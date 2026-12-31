<a id="top"></a>
# Sổ mô tả — bốn trang soạn menu của chủ quán: Sản phẩm, Combo, Topping, Menu & giá (`SMN-01`…`SMN-19`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ. Mở **2026-12-29 bởi T-593**. Mỗi entry là prompt của bước ấy: phiên mới chỉ cần câu *Làm SMN-01*. **Nhận việc** để trống tới lúc nhận.

**Bản mẫu, nguồn so duy nhất của lane:** [ban-hang.html][mau], bấm thử được; lý do từng chỗ ở [san-pham.md][sp], [combo.md][cb], [topping.md][tp], [menu-gia.md][mg], [danh-muc.md][dm]. Mở ở 390 px, thử sáng và
tối. Số trong bản mẫu là minh hoạ. Bản mẫu quyết bố cục; luật quán ở [shop-facts][sf] §4, §6.17, §8.9; cơ chế ở [ADR-190][adr].

## Chung cho mọi bước

Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc ADR-190 trọn. Bước chạm `fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`. Bước BE đọc `docs/product/3-be/01-hop-dong-api.md` §2, §7 trước khi
sửa hợp đồng. Migration lấy mốc giờ sau file mới nhất trong `db/migrations/`.

- **L1** — Màn không cộng, không nhân tiền; giá theo nhân, giá combo, giá mua rời đều là số backend. Ngoại lệ duy nhất là hàm so hai số của ADR-190 điểm 4.
- **L2** — Ghi xong chỉ invalidate rồi đọc lại (ADR-102). Mất phản hồi thì báo *chưa rõ đã ghi hay chưa*, không tự gửi lại.
- **L3** — [Luật chung của bốn trang][luat]: không mất phần đang ghi, nút lùi đóng ngăn trước, tìm không ra thì chỉ chỗ, Enter là lưu trừ ngừng bán và ẩn. `SMN-06` dựng phần dùng chung, bước sau dùng lại.
- **L4** — Danh sách có ba dạng *Thẻ · Danh sách · Gọn*, cùng dữ liệu, cùng thứ tự, không bớt cảnh báo ở dạng nào.
- **L5** — Sửa, ngừng, ẩn, hiện lại, gỡ đều có lý do và để vết (I-018). Thêm mới, xếp thứ tự và bắt đầu bán thì không hỏi lý do. Mọi cửa ghi chỉ mở cho chủ quán.
- **L6** — Đơn đã tạo không đổi giá, tên hay thành phần khi menu đổi (I-009).

**Acceptance chung:**
- **Ax-1** — `./scripts/gate.sh` xanh; bước BE thêm `./scripts/verify.sh --only be`, có migration thêm `db`, bước FE thêm `fe`.
- **Ax-2** (BE) — Test viết trước, có ca: gửi lại, hai người bấm cùng lúc, sai trạng thái, không phiên, sai vai. Migration lùi được, thử trên database đã có dữ liệu.
- **Ax-3** (FE) — Ảnh trang thật cạnh bản mẫu ở 390 px, sáng và tối; đo ở 320, 390, 1360 px: không cuộn ngang, chỗ bấm từ 44 px, chữ chỉ 14 · 16 · 20 · 24 · 30 px, viền ô nhập và vòng chọn từ 3:1, màu báo luôn kèm chữ.
- **Ax-4** — Dòng của trang ở [khung FE][khung] §2 viết lại theo thứ vừa đổi. Mấy dòng ấy đang cũ, ví dụ còn nói trang Sản phẩm không bày giá.

## Đã có gì, còn thiếu gì

Đối chiếu ngày **2026-12-29** với code ở `5cc7a36c`, [hợp đồng][api] `0.169.0`.

| Thứ trong bản mẫu | Đã có | Còn thiếu | Bước |
|---|---|---|---|
| Thêm món ba bước | `POST /menu-items` tạo món và thành phần | trạm, nhóm lựa chọn, dùng lại thành phần có sẵn | SMN-01 |
| Khoá ô *cho chọn thêm* | không gì chặn | tất cả | SMN-02 |
| Đổi giá nêu combo không đổi theo | món, combo, giá đều đọc được | chỉ thiếu màn | SMN-03 |
| Lập combo kèm phụ thu | cửa đặt mức riêng, chỉ ngoài giờ bán | mức phụ thu trong `POST /menu-combos`, mức gợi ý | SMN-04 |
| Danh sách, ngăn từng phần, danh mục trong Sản phẩm | mọi cửa ghi | chỉ thiếu màn | SMN-05, SMN-06, SMN-07 |
| Topping sửa mức tại chỗ | `PUT /menu-options/{id}/surcharge` | chỉ thiếu màn | SMN-08 |
| Combo: khách không thấy, bảng phụ thu | `discontinued` của từng món, `surcharges` | chỉ thiếu màn | SMN-09, SMN-10 |
| Bảng giá ba cột có combo | `GET /menu`, `POST /price-quotes` nhận nhiều dòng | chỉ thiếu màn | SMN-11 |
| Chủ quán xếp thứ tự | không cột nào giữ thứ tự; danh mục xếp theo tên, món theo lúc tạo | tất cả | SMN-12 |
| Hiện lại combo, danh mục | cột ẩn, vết | cửa, nút | SMN-13 |
| *Chưa bán* | không | tất cả | SMN-14 |
| Combo cần xem lại giá | vết đủ để so | phép so, chỗ ghi *Giữ giá cũ* | SMN-15 |
| Các lần đổi giá trước | bảng `record_revision` có đủ | cửa đọc | SMN-16 |
| Gỡ thành phần, gỡ nhóm lựa chọn | không, dòng cũ không được xoá (QD-50) | tất cả | SMN-17 |

## Thứ tự

Bốn bước đầu chặn chỗ mất tiền và làm được ngay, không bước nào chờ bước nào: `SMN-01`, `SMN-02`, `SMN-03`, `SMN-04`. Làm xong chừng ấy là quán thêm được món Tết an toàn, dù trang chưa đẹp.

Rồi dựng trang theo bản mẫu: `SMN-05` → `SMN-06` → `SMN-07` là Sản phẩm; sau `SMN-06` thì `SMN-08` (Topping) và `SMN-09` → `SMN-10` (Combo) làm song song được; `SMN-11` (Menu & giá) đứng sau cả ba vì nó bỏ
các nút đã có chỗ mới. Các bước còn lại thêm dữ liệu mới, dừng sau bước nào trang cũng dùng được: nút chưa có cửa thì không vẽ. `SMN-19` cuối cùng.

<a id="smn-01"></a>
## SMN-01 — Món mới thêm là bếp thấy, khách chọn được nhân

**Vì sao.** Lỗi có sẵn, đọc ra ở T-589. Nút *Thêm món* không hỏi trạm nào làm, máy chủ lưu thành phần không có trạm. Bếp chỉ nhận việc của thành phần có trạm (`be/internal/sanxuat/sql/no_don/thanh_phan.sql`), còn
phần tiền coi thứ không trạm là đã ra bàn (`be/internal/phien/sql/tong_tien.sql`): quán thu tiền món bếp chưa từng thấy. Món có nhân thì khách không chọn được nhân, vì không chỗ nào gắn nhóm *Nhân*. Thành phần mới
chỉ chọn được một trạm, trong khi bánh đi qua hai trạm. ADR-130 ghi hai chỗ hở này từ 2026-10-26.

**Đọc:** ADR-190 điểm 2 · ADR-130 · [san-pham.md][sp] §4, §5, §6 *Thêm món, ba bước* · [shop-facts][sf] §3 (năm trạm), §4.2, §4.8 ca 14 · `be/internal/menu/service.go` (`ThemMon`, `ThemThanhPhanMon`), `sql/them_mon/` ·
hàm `record_revision_capture_added_line` ở migration mới nhất sửa nó · `fe/src/app/chu-quan/_components/form-them-mon.tsx`, `form-them-thanh-phan.tsx`.

**Được sửa:** migration mới (vết cho `menu_item_option_group`, `menu_component_station`), `be/internal/menu/`, hợp đồng, `docs/product/3-be/02-vai-va-quyen.md`, hai form trên và file dữ liệu của chúng, `db/reconcile/`, test.
**Không đụng:** hàm giá, phép sinh việc bếp, phép cộng tiền, bố cục trang.

**Giữ nguyên:** I-004 (đơn duyệt sinh đủ việc cho mọi trạm), I-010, I-018, I-032 (món mới phải có danh mục).

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Thêm món có một thành phần mới ở hai trạm *tráng bánh* và *gấp bánh*, gọi món ấy, duyệt đơn: cả hai trạm có việc, và tiền món chưa tính là đã ra khi bếp chưa làm. Test đi hết đường ấy, đỏ trước khi sửa.
- A2 — Thành phần mới không có trạm bị từ chối, nói đúng ô. Trạm lạ, trạm trùng trong một thành phần cũng bị từ chối, không ghi gì.
- A3 — Dùng lại được thành phần đang có, như *Bánh cuốn*: món mới mang đúng giá gốc và trạm của nó, không sinh thành phần trùng tên.
- A4 — Món có phần nhận nhân mà không gửi nhóm lựa chọn nào thì bị từ chối. Form chọn sẵn *Nhân* và *Lượng nhân* khi có thành phần nhận nhân. Gửi *Lượng nhân* mà thiếu *Nhân* cũng bị từ chối, vì nhóm ấy không bao giờ hiện.
- A5 — Món cũ đã lỡ thiếu trạm hay thiếu nhóm thì gắn thêm được, có lý do; vết nằm trên thành phần hay món. Một câu đối chiếu mới chỉ ra mọi thành phần của món đang bán mà chưa có trạm; chạy trên máy dev và ghi kết quả vào entry.
- A6 — Form theo ba bước của bản mẫu: *Món*, *Bếp làm*, *Soát lại*; chưa chọn trạm thì không đi tiếp. Lưu xong hiện giá từng lựa chọn do backend trả, kèm nút thêm ảnh. Chủ repo thêm một món thử, mở menu của một bàn thấy chọn được nhân, đặt, duyệt, rồi thấy việc ở màn sản xuất. Ax-1, Ax-2, Ax-3 cho riêng form.

**Phiên.** L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), làm được ngay. Người khác duyệt; người ấy soát luôn ADR-190 điểm 2. **Nhận việc.** Claude Code · Opus, 2026-12-29, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-29, Claude Code):
- A1 — `be/internal/don/smn01_mon_moi_test.go` gọi món mới, duyệt đơn: hai trạm có việc, tiền *đã ra* là 0 khi bếp chưa làm. Chạy trên code cũ thì đỏ (trạm tráng bánh có 0 việc).
- A2, A3, A4 — `be/internal/menu/smn01_test.go`, `be/internal/menu/them_mon_test.go`; có ca gửi lại, hai người bấm cùng lúc, sai vai.
- A5 — hai cửa `POST /menu-items/{menu_item_id}/option-groups` và `POST /menu-components/{menu_component_id}/stations`, có lý do, để vết (`db/tests/i018_option_group_station_added_leaves_trail.sql`). Câu đối chiếu
  `I-004/8` chạy trên database dev: 0 dòng, cả sáu thành phần đều có trạm. Hai cửa này chưa có nút trên trang; nút thuộc ngăn sửa từng phần của `SMN-06`.
- A6 — đi thật trên app riêng ở 390 px: thêm món thử, mở `/ban/1`, chọn nhân mộc nhĩ, giá 15.000đ, gửi, duyệt, màn Vận hành hiện *1 bánh tôm*. Đo ở 320, 390 (sáng, tối), 1360 px: không vi phạm Ax-3. Chủ repo chưa bấm thử.
- **Bẫy gặp khi làm, không có trong entry:** gắn trạm đầu tiên cho thành phần đang nằm trong đơn dở thì đơn ấy không bao giờ được tính là đã ra. Cửa từ chối bằng `menu_component_in_open_order` (ADR-190 điểm 2).
- Duyệt (subagent `duyet`, 2026-12-30): không có lỗi phải sửa trước khi nhập, bốn chỗ nên sửa, đã sửa ba. Thêm phần nhận nhân vào món chưa có nhóm lựa chọn nay bị từ chối (hợp đồng `0.175.0`). *Thêm món* khoá
  thành phần dùng lại bằng `FOR KEY SHARE` để không khoá chết với khách đang đặt. Có test giữ khoá của cửa gắn trạm (`TestI004_GanTramChoLuotDatDangGhi`).
- **Còn hở:** gọi thẳng cửa mà chỉ gửi nhóm *Rau* cho món nhận nhân thì vẫn lọt, xem ADR-190 điểm 2, *sau duyệt*; xét ở `SMN-17`. Câu đối chiếu I-004/2 kêu oan khi gắn trạm trúng đúng lúc khách đặt: việc bếp và tiền
  không sai, người duyệt ép mới ra. Câu ấy đã hết kêu oan ở `SMN-19`.

<a id="smn-02"></a>
## SMN-02 — Tích nhầm ở Topping không làm mất phần chọn nhân

**Vì sao.** Lỗi có sẵn, đọc ra ở T-589. Thêm *Rất nhiều nhân* vào nhóm *Lượng nhân* rồi tích nhầm *Nhân* ở ô *cho chọn thêm*: từ lúc ấy nhóm *Nhân* chỉ hiện khi khách đã chọn *Rất nhiều nhân*, nên không khách nào chọn
được nhân, món nào cũng bán giá chay. Không cửa nào gỡ được, ẩn lựa chọn cũng không gỡ.

**Đọc:** ADR-190 điểm 3 · ADR-122 · [topping.md][tp] §2, §5 · `be/internal/menu/service.go` (`ThemLuaChon`) · bảng `option_group_prerequisite` · `fe/src/app/chu-quan/_components/topping.tsx`.

**Được sửa:** `be/internal/menu/`, mô tả của `POST /option-groups/{id}/options` ở hợp đồng, `topping.tsx`, `du-lieu-topping.ts`, test. **Không đụng:** hàm giá, dữ liệu đang có, phần còn lại của trang (làm ở `SMN-08`).

**Giữ nguyên:** I-010, I-013; loại nhân mới vẫn mở được *Lượng nhân* (§8.9, 2026-10-19).

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Gọi thẳng cửa với một nhóm đang luôn hiện thì nhận `invalid_request` ở `enables_option_group_ids`, không ghi gì. Test đỏ trước khi sửa, và kiểm rằng menu khách sau lần gọi ấy vẫn chọn được nhân.
- A2 — Thêm nhân *Tôm* có mở *Lượng nhân* vẫn được: khách chọn Tôm thì thấy *Lượng nhân*, giá đúng.
- A3 — Hai người cùng thêm một lúc không lách được phép kiểm.
- A4 — Trên trang, nhóm *Nhân* chỉ còn một câu *có được chọn lượng nhân không*, chọn sẵn *Có*; hai nhóm kia không có ô nào để tích.
- A5 — Một câu chỉ đọc chạy trên máy dev cho biết đã có nhóm nào lỡ bị khoá kiểu này chưa; có thì ghi vào entry và hỏi chủ repo, không tự sửa dữ liệu. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (tiền, BE rồi FE), làm được ngay. Người khác duyệt. **Nhận việc.** Claude Code · Opus, 2026-12-29, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-29, Claude Code):
- A1, A2, A3 — `be/internal/menu/smn02_test.go`: chạy trên code cũ thì đỏ (cửa trả 201), trên code mới thì xanh. Có ca kèm một nhóm hợp lệ, bốn người cùng bấm, và hai người thêm chéo nhóm nhau năm lượt không khoá chết nhau (cửa khoá các nhóm theo thứ tự mã).
- A4 — `topping.tsx` chỉ hỏi về nhóm vốn hiện theo lựa chọn của nhóm đang thêm, nên nhóm *Nhân* có một câu, chọn sẵn *Có*, hai nhóm kia không có ô nào; hai test ở `topping.test.tsx`.
- A5 — câu chỉ đọc trên database dev: nhóm *Nhân* và *Rau* không có điều kiện nào, *Lượng nhân* có ba điều kiện đều là lựa chọn của *Nhân*. Chưa nhóm nào bị khoá nhầm, không phải sửa dữ liệu.
- Duyệt (subagent `duyet`, 2026-12-30): không thấy lỗi.

<a id="smn-03"></a>
## SMN-03 — Đổi giá món thì nói rõ combo nào vẫn giá cũ

**Vì sao.** Tăng giá gốc *Trứng chín* thì bánh bán lẻ lên ngay, hai combo có trứng chín vẫn bán giá cũ. Đúng luật, vì giá combo đặt riêng (§8.9), nhưng không dòng nào nói ra. Quán đổi giá khoảng một năm một lần nên
không ai nhớ. Đây là chỗ rẻ nhất để chặn mất tiền.

**Đọc:** ADR-190 điểm 4 · [menu-gia.md][mg] §2, §3, §6 *Ngăn đổi giá* · `form-gia-thanh-phan.tsx`, `form-menu.tsx`, `hop-thoai-sua-co-ly-do.tsx`, `du-lieu-menu-gia.ts`, `du-lieu-danh-muc-combo.ts` · `scripts/check-fe-rules.ignore` (miễn `cong-tien` theo file).

**Được sửa:** các file trên, một file hàm so hai số, một dòng miễn, khung FE §6 hàng *Số tiền*, test. **Không đụng:** backend, giá combo, bố cục trang.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Mở form đổi giá gốc *Trứng chín* ở **cả hai** trang đang có form ấy: thấy tên món lẻ đổi theo, và tên cùng giá đang bán của từng combo không đổi theo. Thành phần không combo nào dùng thì nói *Không combo nào dùng*.
- A2 — Combo đang ẩn không kể. Chưa đọc được danh sách combo thì nói chưa đọc được, không nói là không có combo nào.
- A3 — Gõ giá mới thì thấy giá cũ, giá mới và mức tăng hay giảm. Từ gấp đôi trở lên hoặc từ một nửa trở xuống, lần bấm lưu đầu chỉ hỏi lại, bấm lần nữa mới gửi. Giá cũ 0đ thì không hỏi. Test đúng hai mốc.
- A4 — Đổi phụ thu ở Menu & giá cũng nêu combo nào giữ mức cũ.
- A5 — Câu cũ *mọi món dùng chung thành phần này đổi giá theo* không còn. Chủ repo mở `/chu-quan/menu-gia`, bấm đổi giá trứng chín, thấy hai combo được nêu tên rồi bấm *Huỷ*. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet high (FE), làm được ngay. **Nhận việc.** Claude Code · Opus, 2026-12-29, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-29, Claude Code): `so-hai-gia.ts` là hàm so duy nhất, `doi-gia-keo-theo.tsx` dùng chung cho form ở Sản phẩm và Menu & giá.
- A1, A2, A4 — test nhóm *nói món và combo nào đổi theo* ở `menu-gia.test.tsx`, và test *giá gốc thành phần* ở `san-pham.test.tsx`. Màn thật với dữ liệu mẫu: đổi giá *Trứng chín* nêu *Đầy đủ trứng chín 26.000đ* và *Suất trứng chín 20.000đ*.
- A3 — `so-hai-gia.test.ts` thử đúng hai mốc (15.999đ và 16.000đ, 4.001đ và 4.000đ của giá cũ 8.000đ) và giá cũ 0đ; test màn thử bấm hai lần mới gửi, đổi số khác thì hỏi lại.
- A5 — câu cũ đã bỏ. Đo hai hộp đổi giá và đổi phụ thu ở 320, 390 (sáng, tối), 1360 px: không vi phạm Ax-3 trong hộp; phần còn lại của trang Menu & giá sửa ở `SMN-11`. Chủ repo chưa bấm thử.

<a id="smn-04"></a>
## SMN-04 — Lập combo là có luôn phụ thu

**Vì sao.** Combo mới bán ngay với mọi phụ thu 0đ, mà mức phụ thu chỉ đặt được ngoài giờ bán. Lập lúc 8 giờ sáng thì tới hết giờ bán khách chọn thịt, nhiều nhân cho mọi cái bánh trong combo mà không trả thêm đồng nào.

**Đọc:** ADR-190 điểm 5 · ADR-117 · ADR-142 · [combo.md][cb] §2, §3 dòng 1, §5 *Lập combo* · `be/internal/combo/service.go` (`Them`, `DatMuc`), `sql/them/`, `sql/dat_muc/` · `fe/src/app/chu-quan/_components/combo.tsx`.

**Được sửa:** `be/internal/combo/`, `be/internal/menu/` nếu mức gợi ý đọc ở đó, hợp đồng, form lập combo, test. **Không đụng:** hàm giá, cửa đặt mức đang có, luật sửa combo ngoài giờ bán.

**Giữ nguyên:** I-034, I-032, I-018; lựa chọn chưa đặt mức vẫn cộng 0đ và combo vẫn bán (§8.9 lượt tám).

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Lập combo kèm mức phụ thu lúc 8 giờ sáng: khách gọi ngay combo ấy với nhân thịt thì trả đúng giá combo cộng mức nhân số suất. Test tính thử và test đặt đơn.
- A2 — Một mức sai (lựa chọn không thuộc nhóm của món, số âm, trùng cặp) thì cả combo không được tạo, lỗi chỉ đúng dòng.
- A3 — Form điền sẵn mức theo món lẻ; số gợi ý do backend tính, kể cả món có hai phần nhận nhân, màn không nhân. Chủ quán sửa được từng ô, và thấy ô nào đang 0đ.
- A4 — Form cũ không gửi mức vẫn lập được combo như trước, và trang nói rõ *phụ thu đang 0đ* kèm chỗ đặt.
- A5 — Form theo ba bước của bản mẫu: *Món*, *Giá*, *Phụ thu*. Bước *Giá* đặt giá mua rời các món ấy cạnh ô giá combo, là số backend tính thử; đọc không được thì để trống, không chặn lưu.
- A6 — Chủ repo lập một combo thử, mở menu khách chọn nhiều nhân, thấy giá tăng đúng. Ax-1, Ax-2, Ax-3 cho riêng form.

**Phiên.** L2 · Opus high (tiền, BE + hợp đồng, rồi FE), làm được ngay. Người khác duyệt. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — `be/internal/don/smn04_combo_moi_test.go`: lập combo qua cửa rồi tính thử và đặt đơn QR ngay, tổng đúng giá combo cộng mức nhân số suất. `be/internal/combo/smn04_test.go`: lập giữa giờ bán được, còn sửa mức sau đó vẫn khoá.
- A2 — tám ca mức sai cùng sai vai, không phiên: đúng dòng `surcharges[1]…`, số combo, món, mức không đổi.
- A3 — cửa đọc `GET /menu-combos/surcharge-suggestions`; test món ba phần nhận nhân ra 3.000đ cho mức 1.000đ. Ô 0 hay trống ghi *đang cộng 0đ*.
- A4 — `surcharges` không bắt buộc, test lập combo cũ giữ nguyên và xanh; khung chi tiết của combo chưa đặt mức nói *Phụ thu đang 0đ* kèm chỗ đặt.
- A5, A6 — đi thật ở 390 px: combo 15.000đ gồm bốn suất nhận nhân, khách chọn nhân thịt, nhiều nhân, thấy 23.000đ. Đo ở 320, 390 (sáng, tối), 1360 px: không vi phạm Ax-3 trong ngăn. Chủ repo chưa bấm thử.
- Duyệt (subagent `duyet`, 2026-12-30): không thấy lỗi ở backend. Tìm ra một đường lập combo phụ thu 0đ: bản gợi ý cũ trong bộ đệm, lần đọc lại hỏng. Đã sửa: form chỉ nhận bản đọc sau lúc mở, có test
  *mức gợi ý cũ không được dùng để lập combo*. Câu báo xong chỉ nói *kèm phụ thu* khi có mức lớn hơn 0.
- Giá mua rời tính ở lựa chọn rẻ nhất của mỗi món, vì giá combo cũng là giá chưa cộng phụ thu. Màn không nói *rẻ hơn bao nhiêu*: ADR-190 điểm 4 chỉ cho form đổi giá được so hai số.

<a id="smn-05"></a>
## SMN-05 — Trang Sản phẩm dùng được bằng điện thoại

**Vì sao.** Bảng sáu cột rộng 668 px trong khung 364 px, nút *Cập nhật* nằm ngoài màn, phải kéo ngang mới thấy. Ba cột ghi thứ giống nhau ở mọi dòng. Chữ 9 tới 12 px, 13 trong 16 chỗ bấm thấp hơn 44 px.

**Đọc:** [san-pham.md][sp] §5, §6 *Danh sách món* · bản mẫu, thẻ *Sản phẩm* · `san-pham.tsx`, `anh-san-pham.tsx`, `du-lieu-san-pham.ts` · `fe/src/components/shared/` (dòng danh sách di động, nút chuyển dạng) · ADR-152.

**Được sửa:** `san-pham.tsx`, file tách từ nó, CSS của trang, test. **Không đụng:** backend, nội dung các form trong ngăn (làm ở `SMN-06`).

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Ở 390 px chạm cả dòng là mở món. Mỗi dòng có ảnh, tên, giá mặc định, *có trong N combo*; chỉ ghi trạng thái khi khác thường. Trên máy tính món mở ở bên phải.
- A2 — Ô lọc *Đang bán*, *Ngừng bán* có số đếm. Tìm không dấu. Tìm món đang ở ô khác thì nói nó ở đâu, kèm nút sang.
- A3 — *Thẻ · Danh sách · Gọn*, cùng món, cùng thứ tự. Món chưa xếp danh mục vẫn hiện.
- A4 — *Xem như khách* mở đúng menu khách đang thấy, ở thẻ mới của trình duyệt.
- A5 — Viền ô nhập và vòng chọn bàn phím của trang đạt 3:1 ở cả hai nền. Token chung `--input`, `--ring` đang dưới mức ấy ở nền sáng: sửa token thì chụp thêm ba trang khác để biết không vỡ, và ghi vào entry.
- A6 — Chủ repo mở trang bằng điện thoại, thấy và mở được mọi món mà không kéo ngang. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau SMN-01. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1, A2, A3, A4 — `san-pham.test.tsx`, các ca `SMN-05`: chạm dòng mở món, đếm ô lọc, tìm `cha que`, chỉ sang ô *Ngừng bán*, ba dạng cùng nội dung, món chưa xếp vẫn hiện, `/dat-mon` ở thẻ mới. Trên máy tính món mở ở ngăn bên phải.
- A5 — không sửa token chung: dùng lớp `vienRo` ở vỏ trang và ngăn, nên không trang nào khác đổi.
- Ax-3 — đo ở 320, 390 (sáng, tối), 1360 px, cả ba dạng và ngăn món: không vi phạm. Bảng cũ còn mở được *Xem giá khác*; nay dòng chỉ ghi giá mặc định, đủ giá ở Menu & giá tới khi `SMN-06` bày trong món.
- A6 — chủ repo chưa mở thử bằng điện thoại.

<a id="smn-06"></a>
## SMN-06 — Một món mở từng phần, không mất chữ đang ghi

**Vì sao.** Ngăn *Cập nhật* có sáu biểu mẫu nối nhau: 12 ô nhập, sáu ô *Lý do*, sáu nút lưu, dễ điền chỗ này mà bấm lưu chỗ kia. Đổi số lượng phải sang trang khác. Ngừng *Giò* thì bốn combo biến mất khỏi menu khách mà
không ai báo. Chạm ra ngoài là mất phần đang ghi.

**Đọc:** [san-pham.md][sp] §4, §6 *Luật chung*, *Mở một món* · bản mẫu, chạm một món · `fe/src/components/shared/ngan-day.tsx` · `form-doi-ten-mon.tsx`, `form-danh-muc-mon.tsx`, `form-them-thanh-phan.tsx`, `form-ngung-ban.tsx`,
`form-ban-lai.tsx`, `form-anh-san-pham.tsx`, `form-menu.tsx` · `../lean_wt/_claude_logs/T-591-skill/hanh-vi.mjs` (các ca đã kiểm trên bản mẫu).

**Được sửa:** các file trên, một phần dùng chung mới cho *hỏi trước khi bỏ* và *nút lùi đóng ngăn*, test. **Không đụng:** backend; nút *Đổi số lượng* ở Menu & giá giữ tới `SMN-11`.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Sáu phần *Tên và danh mục, Bếp làm, Khách chọn, Giá, Trong N combo, Ảnh*; mỗi lúc một biểu mẫu, một ô *Lý do*, một nút lưu. Lưu xong ngăn còn mở, phần ấy ghi *Đã lưu*.
- A2 — *Bếp làm* ghi trạm của từng thành phần, thêm được thành phần, đổi được số lượng. Đang giờ bán thì nhắc lượt gọi sau mới làm theo số mới (§6.17), vẫn cho lưu; ngoài giờ thì không nhắc. *Khách chọn* gắn thêm được nhóm bằng cửa của `SMN-01`; nút gỡ chưa vẽ (`SMN-17`).
- A3 — *Giá* chỉ hiện, có đường sang đúng ngăn đổi giá ở Menu & giá; form giá gốc trùng ở đây bỏ.
- A4 — Bấm *Ngừng bán* thì nêu tên combo sẽ nghỉ theo rồi mới hỏi lý do. *Bán lại* nêu combo trở lại, và combo nào chưa trở lại vì còn món khác đang ngừng.
- A5 — Đang ghi dở mà chạm nền, bấm đóng, Esc, nút lùi hay mở phần khác thì hỏi lại; *Ghi tiếp* giữ nguyên chữ; chưa ghi gì hoặc vừa lưu thì không hỏi. Đóng ngăn thì bàn phím về đúng dòng vừa mở.
- A6 — Phần dùng chung có test riêng và chưa trang nào khác phải sửa theo. Chủ repo đổi tên một món, chạm nhầm ra ngoài, thấy máy hỏi. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau SMN-05. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1, A2, A3, A4 — `san-pham.test.tsx`, `anh-san-pham.test.tsx`. Đi thật ở 390 px: ngừng *Giò bán rời* thì ngăn kể bốn combo nghỉ theo, menu khách từ 11 còn 7 combo; bán lại thì đủ 11.
- A5 — `giu-phan-dang-ghi.test.tsx`. Đi thật: gõ dở rồi chạm nền, *Ghi tiếp* còn nguyên chữ; bấm lùi máy hỏi lần nữa, *Bỏ* thì ngăn đóng và vẫn ở trang Sản phẩm.
- Tên và danh mục là hai lệnh, nhiều số phần là nhiều lệnh: hỏng giữa chừng thì nói phần nào đã lưu và chỉ gửi lại phần thiếu. Lưu một lần cho cả nhóm số phần là `SMN-17` A5.
- Ax-3 — đo ngăn ở 320, 390 (sáng, tối), 1360 px: không vi phạm.
- A6 — chủ repo chưa bấm thử.

<a id="smn-07"></a>
## SMN-07 — Danh mục nằm trong Sản phẩm, nhóm tên *Thực đơn*

**Vì sao.** Trang Danh mục liệt kê lại đúng sáu món của trang Sản phẩm; quán có một danh mục mà mỗi món có một nút *Chuyển danh mục* bấm vào không có gì để chọn. Chủ repo nhận 2026-12-29 (U-175): còn bốn trang, nhóm đổi tên thành *Thực đơn*.

**Đọc:** [danh-muc.md][dm] §2, §4, §5 · [san-pham.md][sp] §2 *Tên nhóm và thứ tự* · `muc-chu-quan.ts`, `thanh-dieu-huong.tsx`, `danh-muc.tsx`, `form-danh-muc-mon.tsx` · ADR-190 điểm 1.

**Được sửa:** các file trên, `san-pham.tsx`, trang `/chu-quan/danh-muc`, khung FE §1, §2, test. **Không đụng:** backend; *Xếp thứ tự* (`SMN-12`) và *Hiện lại* (`SMN-13`) chưa vẽ.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Thanh điều hướng có nhóm *Thực đơn* gồm Sản phẩm, Combo, Topping, Menu & giá, đúng thứ tự ấy, ở điện thoại và máy tính.
- A2 — `/chu-quan/danh-muc` chuyển về trang Sản phẩm; dấu trang cũ và mọi đường dẫn trong app không gãy.
- A3 — Đầu mỗi nhóm món có dấu ⋯ mở *Đổi tên*, *Ẩn nhóm này*; cuối trang có *Thêm danh mục*. Ẩn thì nói mấy món chuyển sang *Món khác* và **vẫn bán**. Tên trùng báo ngay ở ô tên.
- A4 — Chỉ còn một danh mục thì không hiện ô chuyển danh mục. Danh mục chưa có món thì nói khách chưa thấy nó.
- A5 — Chủ repo thêm nhóm *Đặc sản*, chuyển một món vào, mở menu khách thấy nhóm mới. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau SMN-06. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — `chu-quan.test.tsx`: nhóm *Thực đơn* gồm Sản phẩm, Combo, Topping, Menu & giá, đúng thứ tự.
- A2, A3, A4 — `danh-muc.test.tsx`, `san-pham.test.tsx`; đi thật: `/chu-quan/danh-muc` mở ra trang Sản phẩm.
- A5 — đi thật ở 390 px: thêm danh mục *Đặc sản*, trang nói khách chưa thấy nó; chuyển *Bánh trứng vàng* vào thì `GET /menu` có nhóm *Đặc sản*. Chủ repo chưa bấm thử.
- Ax-3 — đo ngăn danh mục ở bốn khung: không vi phạm.

<a id="smn-08"></a>
## SMN-08 — Topping sửa mức cộng ngay tại chỗ

**Vì sao.** Trang hiện mức phụ thu mà không cho sửa, phải sang Menu & giá. Ba biểu mẫu *Thêm lựa chọn* luôn mở, trang dài 2.205 px cho chín lựa chọn. Thêm nhân mới thì bảy combo cộng 0đ mà không trang nào nhắc.

**Đọc:** [topping.md][tp] §2, §3, §4, §6 · bản mẫu, thẻ *Topping* · `topping.tsx`, `du-lieu-topping.ts`, form đổi phụ thu ở `form-menu.tsx` · [shop-facts][sf] §4.4, §8.9 lượt tám.

**Được sửa:** các file trên, test. **Không đụng:** backend, mức phụ thu trong combo; *Đổi phụ thu* ở Menu & giá giữ tới `SMN-11`.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Mỗi nhóm một thẻ gọn, đầu thẻ nói hiện khi nào và món nào dùng; *Thêm* bấm mới mở. Trang ở 390 px không quá hai màn với dữ liệu hôm nay.
- A2 — Chạm một lựa chọn để đổi mức: nêu món lẻ đổi theo và combo giữ mức cũ, dùng lại hàm so của `SMN-03`. Mức mới trùng mức cũ thì không gửi.
- A3 — Lựa chọn mặc định ghi *Đang là mặc định nên không ẩn được*. Ẩn, bật lại có lý do như hôm nay; lựa chọn đã ẩn gom vào một dòng.
- A4 — Nhóm *Rau* ghi *không tính tiền*, không có ô mức cộng: máy nhân mức với số phần nhận nhân mà canh có 0 phần, nên đặt mức nào khách cũng trả 0đ.
- A5 — Thêm nhân xong thì nêu tên các combo đang cộng 0đ cho nhân ấy, kèm nút sang Combo. Tên trùng báo ở ô tên.
- A6 — Chủ repo đổi mức một lựa chọn rồi đổi lại, thấy giá món lẻ ở menu khách đổi theo hai lần. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau SMN-02, SMN-03, SMN-06. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — `topping.test.tsx`; trang cao 1.343 px ở khung 390×844, dưới hai màn (trước là 2.205 px).
- A2, A3, A4, A5 — `topping.test.tsx`: mức trùng không gửi, mặc định nói vì sao không ẩn được, nhóm *Rau* không có ô mức cộng, thêm nhân xong nêu tên combo kèm đường sang Combo, tên trùng báo ở ô tên.
- A6 — đi thật: Mộc nhĩ lên 1.500đ thì `GET /menu` trả bánh cuốn mộc nhĩ 4.500đ, về 1.000đ thì trả 4.000đ. Chủ repo chưa bấm thử.
- Ax-3 — đo trang, ngăn đổi mức, ngăn thêm và dạng *Thẻ* ở bốn khung: không vi phạm; nút lùi đóng ngăn, vẫn ở trang.

<a id="smn-09"></a>
## SMN-09 — Trang Combo nói đúng điều khách thấy

**Vì sao.** Hết giò thì bốn combo biến khỏi menu khách mà trang vẫn ghi *Hiển thị*. Mỗi combo có hai nút *Chi tiết* và *Sửa* mở gần như cùng một chỗ, 41 chỗ chữ 10 px, và *6 phụ thu* không cho biết cộng bao nhiêu.

**Đọc:** [combo.md][cb] §3, §4, §5 *Danh sách* · bản mẫu, thẻ *Combo* · `combo.tsx`, `combo.css`, `du-lieu-danh-muc-combo.ts` · `POST /price-quotes`, dòng combo có `portions` ở [hợp đồng][api].

**Được sửa:** các file trên, một file đọc giá theo nhân dùng chung với `SMN-11`, test. **Không đụng:** backend, hộp *Sửa combo* (`SMN-10`).

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Combo có món đang ngừng ghi *Khách không thấy*, nêu tên món gây ra. Ô lọc *Đang bán*, *Khách không thấy*, *Đã ẩn* có số đếm; một combo ở đúng một ô. Test so với chính danh sách combo của `GET /menu`.
- A2 — Giá to là giá nhân mặc định, dưới là giá chay và nhiều nhân, cả ba từ backend, đọc bằng ít lời gọi nhất có thể, không một lời gọi cho mỗi ô.
- A3 — Lỗi khi đọc giá thì vẫn thấy combo và giá đặt, không hiện số bịa.
- A4 — Chạm cả dòng để mở; *thành phần combo* đổi thành *món trong combo*; tiền viết *26.000đ* như mọi trang khác. Ba dạng xem, tìm chỉ chỗ như `SMN-05`.
- A5 — Chủ repo ngừng bán Giò, mở Combo thấy các combo có giò ở ô *Khách không thấy*, bán lại thì chúng về *Đang bán*. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau SMN-04, SMN-06. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — `combo.test.tsx`: mỗi combo ở đúng một ô, ô *Đang bán* bằng danh sách combo của `GET /menu`. Đi thật: ngừng Giò thì ô đếm 7 và 4, menu khách trả 7 combo; bán lại thì 11 và 0, menu khách 11.
- A2 — cả danh sách một `GET /menu` và một `POST /price-quotes`; test soát đúng thân gửi.
- A3 — `/price-quotes` trả lỗi thì dòng chỉ còn giá đặt, trang nói chưa đọc được giá theo nhân.
- A4 — chạm dòng mở ngăn xem; *Món trong combo*; tiền viết *26.000đ*. Bảng ngang và dạng danh sách riêng cho điện thoại bỏ, thay bằng ba dạng.
- Ax-3 — đo ba dạng và ngăn xem ở bốn khung: không vi phạm. Hộp *Sửa combo* còn chữ 11, 12 px, là phần của `SMN-10`.
- A5 — chủ repo chưa bấm thử.

<a id="smn-10"></a>
## SMN-10 — Hộp *Sửa combo* báo trước và gọn lại

**Vì sao.** Đang giờ bán, hộp cho điền hết rồi bấm lưu mới từ chối. Lưu một phần thì hộp đóng, phải mở lại làm phần kia. 12 ô phụ thu xếp một cột với nhãn dài, và lựa chọn chưa đặt mức thì cộng 0đ mà không nói.

**Đọc:** [combo.md][cb] §3 dòng 3, 5, 9, §5 *Sửa combo* · ADR-142 (ba phần, ba nút lưu, giữ nguyên) · `GET /order-intake/status` ở [hợp đồng][api] · `combo.tsx`, `form-anh-combo.tsx`.

**Được sửa:** hộp *Sửa combo* và file tách từ nó, test. **Không đụng:** backend, luật chỉ sửa ngoài giờ bán (§8.9).

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Đang giờ bán thì đầu hộp nói sửa được khi nào, nút lưu của phần món, giá và phần phụ thu khoá sẵn; phần ảnh vẫn dùng được. Quán đang tạm dừng nhận đơn thì đường đọc không nói giờ: giữ câu nhắc như hôm nay, không khoá.
- A2 — Hộp mở lúc còn giờ bán, hết giờ thì khoá tự gỡ mà không mất chữ đang ghi. Backend vẫn là nơi từ chối cuối cùng, và lời từ chối ấy hiện đúng chỗ.
- A3 — Phụ thu là bảng: mỗi món một cột có số suất, mỗi lựa chọn một dòng. Ở 320 px không ô nào bị cắt. Ô chưa đặt mức ghi rõ đang cộng 0đ.
- A4 — *Lấy mức của món lẻ* điền số gợi ý của backend (`SMN-04`) để soát, chưa ghi gì tới khi bấm lưu.
- A5 — Lưu một phần thì hộp còn mở, phần ấy ghi *Đã lưu*, phần kia đang ghi dở không mất.
- A6 — Chủ repo mở *Sửa combo* trong giờ bán, thấy ngay vì sao chưa sửa được. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet high (FE), sau SMN-09. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1, A2, A3, A4, A5 — `combo.test.tsx`, nhóm `SMN-10`: khoá và lời nhắc theo ba trạng thái giờ, hết giờ thì khoá tự gỡ mà chữ còn nguyên, bảng món theo cột kèm số suất, ô trống nói đang cộng 0đ, điền mức món lẻ chưa gửi gì, lưu một phần thì phần kia còn dở.
- Giờ 11:00 trong lời nhắc là giờ bán đã chốt ở shop-facts §1; đường đọc trạng thái không trả giờ. Đổi giờ bán thì sửa câu này cùng `CAU_NGOAI_GIO`.
- Đi thật trong giờ bán ở bốn khung: hai nút lưu khoá, *Lưu ảnh* mở; bảng ở 320 px rộng đúng khung, không ô nào bị cắt; không vi phạm Ax-3.
- Đi thật bắt được một lỗi của `SMN-06`: mở *Sửa* từ ngăn xem thì nút lùi đầu tiên không ăn. Đã vá ở `giu-phan-dang-ghi.tsx`, có test.
- `combo.css` không còn trang nào nạp; xoá file là việc của chủ repo.
- A6 — chủ repo chưa bấm thử.

<a id="smn-11"></a>
## SMN-11 — Menu & giá là một bảng giá đủ cả combo

**Vì sao.** Sáu món lẻ có giá, bảy combo thì không. Mỗi món có nhân in bảy dòng trong khi chỉ có ba mức, trang dài hơn bốn màn. *Ngừng bán* ở đây xong thì món biến khỏi trang, không có nút bán lại.

**Đọc:** [menu-gia.md][mg] §2, §5, §6 · bản mẫu, thẻ *Menu & giá* · [shop-facts][sf] §4.3 · `menu-gia.tsx`, `du-lieu-menu-gia.ts`, `form-menu.tsx` · file đọc giá của `SMN-09`.

**Được sửa:** các file trên, test, khung FE §2 và phần §6 nói về trang này. **Không đụng:** backend.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Bảng *Chay, Thịt, Nhiều nhân* có đủ món lẻ đang bán và combo khách đang thấy, khớp từng số với menu khách và bảng §4.3. Ở 390 px mỗi món một dòng.
- A2 — Cột sinh từ giá thật: lựa chọn cùng giá thì gom một cột; loại nhân có giá riêng thì món ấy thêm một dòng. Test với nhân *Tôm* giá khác: không giá nào bị giấu.
- A3 — Chạm món lẻ mở ngăn đổi giá gốc của `SMN-03`; món nhiều thành phần thì chọn thành phần. Chạm combo mở hộp *Sửa combo*.
- A4 — *Ngừng bán*, *Đổi số lượng*, *Đổi phụ thu* rời trang này, và test chứng minh mỗi việc còn đúng một chỗ bấm: hai việc đầu ở Sản phẩm, việc thứ ba ở Topping.
- A5 — Trên máy tính combo đứng cột bên phải. Số lời gọi tính thử không tăng theo số món nhân số lựa chọn; ghi con số trước và sau vào entry.
- A6 — Chủ repo mở trang, đọc hết giá của quán mà cuộn không quá hai màn. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high (FE), sau SMN-06, SMN-08, SMN-10. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — `menu-gia.test.tsx`; đi thật: mọi số món lẻ trên bảng bằng số của `GET /menu`, combo bằng số của `POST /price-quotes`; *Đầy đủ trứng chín* 26.000, 30.000, 34.000đ như shop-facts §4.3.
- A2 — test với nhân *Tôm* giá khác (món lẻ và combo) và với một nhóm thứ ba có cộng tiền: mọi giá của backend đều có mặt trên bảng.
- A3 — chạm món lẻ mở ngăn đổi giá gốc, món nhiều thành phần thì chọn trước; chạm combo mở *Sửa combo*.
- A4 — test soát mã nguồn: ngừng bán, đổi số phần chỉ còn ở ngăn món, đổi phụ thu chỉ còn ở Topping.
- A5 — lời gọi tính thử khi mở trang: trước là một lần mỗi món (6), nay một lần cho cả trang, đếm trên trình duyệt. Từ 1024 px combo đứng cột bên phải.
- A6 — đo ở khung 390×844: 1.806 px với 11 combo của máy thử, mỗi dòng khoảng 57 px, nên với bảy combo thật khoảng 1.580 px, dưới hai màn. Chủ repo chưa đọc thử.
- Ax-3 — đo trang và ngăn ở bốn khung: không vi phạm.
- `hop-thoai-sua-co-ly-do.tsx` không còn trang nào dùng; xoá file là việc của chủ repo.

<a id="smn-12"></a>
## SMN-12 — Chủ quán tự xếp thứ tự menu

**Vì sao.** Chủ repo nhận 2026-12-29 (U-176): chủ quán tự xếp thứ tự nhóm và món. Hôm nay nhóm xếp theo tên, món theo lúc tạo, trang của chủ quán lại theo tên món, và màn khách có luật viết cứng *Canh bánh cuốn* luôn cuối.

**Đọc:** ADR-190 điểm 6 · [danh-muc.md][dm] §2, §5 *Xếp thứ tự* · `be/internal/gia/sql/doc_mon_dang_ban.sql`, `doc_danh_muc_menu.sql`, `be/internal/danhmuc/` · `fe/src/app/ban/_components/thuc-don-khach.tsx` (`cuoiDanhSach`) · I-032.

**Được sửa:** migration mới, `be/internal/danhmuc/`, `gia/`, hợp đồng, ma trận quyền, ngăn *Xếp thứ tự*, các màn đang tự xếp món, `quality/invariants.md`, test. **Không đụng:** giá, thứ tự combo (vẫn dưới món lẻ, theo tên).

**Giữ nguyên:** I-032, I-018; §4.9 combo luôn ở dưới.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Chạy migration xong khách thấy **đúng thứ tự hôm nay**, kể cả canh ở cuối. So menu trước và sau.
- A2 — Đổi chỗ bằng nút lên xuống, lưu một lần cho cả menu. Menu bàn, đặt món web, gọi hộ, Sản phẩm, Menu & giá và ô chọn món của combo cùng một thứ tự, và không màn nào còn tự xếp lại.
- A3 — Danh sách gửi lên thiếu, thừa hay trùng món thì bị từ chối, không ghi nửa chừng. Hai người cùng lưu thì người sau thắng trọn, không trộn. Có người vừa thêm món thì báo đọc lại.
- A4 — Danh mục mới, món mới đứng cuối. Món chuyển nhóm đứng cuối nhóm mới. Ẩn rồi hiện lại nhóm thì chỗ cũ còn nguyên.
- A5 — Không hỏi lý do, vẫn có vết ai xếp lúc nào. Dùng được bằng bàn phím, trình đọc màn hình nói vị trí mới.
- A6 — Chủ repo đưa một món lên đầu, mở menu khách thấy nó đứng đầu. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau SMN-07. Người khác duyệt. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — chép dữ liệu thử sang database riêng, chạy migration rồi so thứ tự menu khách trước và sau: giống hệt, canh ở cuối. Món chưa xếp danh mục thì canh không còn được đẩy xuống (`60-luoc-do-thu-tu-menu.md`).
- A2 — `TestI032_XepThuTuCaMenuMotLan`, `xep-thu-tu.test.tsx`. Đi thật ở 390 px: đưa *Giò bán rời* và nhóm *Món lẻ* lên đầu thì `GET /menu`, `/dat-mon`, Menu & giá cùng một thứ tự; Sản phẩm, ô chọn món của combo, menu bàn và gọi hộ đọc cùng hai cửa đọc ấy. Bỏ `cuoiDanhSach` viết cứng ở menu khách, không màn nào còn tự xếp món.
- A3 — `TestI032_ThuTuCuBiTuChoiKhongGhiNuaChung` bảy ca và ca vừa có người thêm món; `TestI032_HaiNguoiCungLuuNguoiSauThangTron`.
- A4 — `TestI032_ChoCuCuaNhomAnVaMonChuyenNhom`, `db/tests/i032_menu_display_order.sql`.
- A5 — vết mang người và lý do *Xếp lại thứ tự menu*, lưu y nguyên thì không sinh vết. Đi thật bằng phím Enter: con trỏ ở lại đúng nút, trình đọc màn hình nghe *Giò bán rời: món thứ 1 trên 5*.
- Ax-1, Ax-2, Ax-3 — đo ngăn ở 320, 390 (sáng, tối), 1360 px: không vi phạm; nút lùi đóng ngăn, vẫn ở trang.
- A6 — chủ repo chưa bấm thử.
- Duyệt (2026-12-30, subagent `duyet`): nhập được. Đã vá theo lời duyệt: thêm ca vết cho cửa mới, ca thứ tự món trên `GET /menu`, test đua đỏ khi bỏ khoá, câu báo khi đọc lại hỏng.

<a id="smn-13"></a>
## SMN-13 — Hiện lại combo và danh mục đã ẩn

**Vì sao.** Ẩn nhầm combo thì phải lập lại từ đầu; ẩn nhầm danh mục thì tạo nhóm mới rồi chuyển từng món. Chủ repo nhận 2026-12-29 (U-177): hiện lại đúng cái cũ, có lý do, combo thì nhắc xem lại giá.

**Đọc:** ADR-190 điểm 7 · ADR-126 (bán lại món) · [combo.md][cb] §7 · [danh-muc.md][dm] §5 · `be/internal/combo/service.go` (`An`), `be/internal/danhmuc/service.go` (`An`) · migration `20261014160000_danh_muc_combo`.

**Được sửa:** migration mới (tên combo đang hiện không trùng), `combo/`, `danhmuc/`, hợp đồng, ma trận quyền, hai trang, `quality/invariants.md`, test. **Không đụng:** món, giá, mức phụ thu của combo vừa hiện lại.

**Giữ nguyên:** I-032 (ẩn chứ không xoá), I-018, I-009.

**Chưa rõ:** nếu máy đang có hai combo trùng tên cùng hiện thì migration không chạy được. Đếm trước; có thì hỏi chủ repo giữ tên nào, không tự đổi tên.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Hiện lại combo: cùng mã, cùng món, giá, phụ thu, ảnh; khách thấy ngay. Còn món đang ngừng thì combo về *Khách không thấy*, nêu lý do.
- A2 — Hiện lại danh mục: mọi món trước đây ở đó về lại, trừ món đã được chuyển đi nơi khác.
- A3 — Trùng tên với cái đang hiện thì từ chối, nói phải đổi tên cái nào. Lập combo trùng tên cũng bị từ chối ở ô tên. Hiện lại cái đang hiện thì từ chối, bấm hai lần không để hai vết.
- A4 — Hiện lại combo xong mở sẵn phần giá, ghi giá này đặt từ ngày nào.
- A5 — Ẩn rồi hiện lại: báo giá tại một mốc trong lúc ẩn vẫn từ chối, đơn nhập bù cho ngày trước lúc ẩn vẫn tính được.
- A6 — Chủ repo ẩn một combo, hiện lại, thấy nó trên menu khách như cũ. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau SMN-07, SMN-10. Người khác duyệt. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — `TestI032_HienLaiComboGiuNguyenMoiThu`: cùng mã, món, giá, phụ thu, ảnh; làm được giữa giờ bán. Món còn ngừng thì ngăn nói khách chưa thấy vì món nào (`combo.test.tsx`).
- A2 — `TestI032_HienLaiDanhMucMonVeLai`: món còn ở đó về lại, món đã chuyển đi ở nguyên nơi mới.
- A3 — khoá `menu_combo_active_name_key`; `TestI032_ComboDangHienKhongTrungTen`; bấm lần hai bị từ chối, không thêm vết. Cái đang ẩn không đổi tên được nên máy nói phải đổi tên cái đang hiện. Lập combo trùng tên báo ở ô tên. Dữ liệu thử và menu mồi không có combo trùng tên; dữ liệu thật của quán chưa đếm, trùng thì migration dừng và nêu tên.
- A4 — hiện xong mở sẵn ngăn sửa, ghi *Giá 26.000đ đặt từ ngày …* (`price_set_at`, `TestI032_LucDatGiaCombo`).
- A5 — `TestI034_GiaComboTaiMocTrongLucAn`: trước lúc ẩn và sau khi hiện lại tính được, mốc trong lúc ẩn bị từ chối.
- A6 — đi thật ở 390 px: ẩn một combo thì menu khách từ 11 còn 10, hiện lại thì đủ 11; danh mục hiện lại đứng đúng chỗ cũ. Chủ repo chưa bấm thử.
- Duyệt (`duyet`, 2026-12-30): một lỗi chặn (dữ liệu giả của test Menu & giá thiếu `price_set_at`) và bốn lỗi nhẹ đã sửa: test lập combo trùng tên ở ô tên, *Đọc lại danh sách* đọc cả danh mục ẩn, hợp đồng nêu `menu_combo_name_taken` ở lập và cập nhật combo, đối chiếu `I-032/1` và `db/tests/i032_combo_name_unique.sql` xét tên combo. Còn lại: suất mỗi ngày tính cả ngày bị ẩn, ghi ở F-098.
- Ax-3 — đo ngăn ở 320, 390 (sáng, tối), 1360 px: không vi phạm.

<a id="smn-14"></a>
## SMN-14 — Món và combo mới chờ soát rồi mới bán

**Vì sao.** Bấm lưu là lên menu khách ngay, gõ nhầm giá thì khách đã đặt được. Bản mẫu chủ repo xem có trạng thái *Chưa bán* và nút *Bắt đầu bán*.

**Đọc:** ADR-190 điểm 8 · ADR-126 · bản mẫu, *Thêm món* và *Lập combo* · mọi chỗ đọc `discontinued_at`, `hidden_at` (`grep -rn` trong `be/internal/`), nhất là `tongket/sql/dang_ban.sql`, `yeuthich/`.

**Được sửa:** migration mới, `menu/`, `combo/`, `danhmuc/`, hợp đồng, bốn trang, `quality/invariants.md`, test. **Không đụng:** công thức của hàm giá, phép chặn đặt món đã ngừng.

**Giữ nguyên:** I-013, I-018, I-032; ngừng bán, bán lại, ẩn, hiện lại vẫn chạy như trước.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Món vừa thêm: khách, quầy, gọi hộ, yêu thích và báo giá đều chưa thấy hoặc từ chối nó. Chủ quán thấy ở ô *Chưa bán* có số đếm, và soát được giá từng lựa chọn qua **chính hàm giá đang có**, bằng một đường đọc chỉ chủ quán vào được; không viết phép tính thứ hai.
- A2 — *Bắt đầu bán* một chạm, không hỏi lý do, vẫn có vết. Bấm hai lần chỉ một vết. Combo bắt đầu bán được cả trong giờ bán.
- A3 — Món *chưa bán* không lẫn với món *ngừng bán* ở mọi trang, kể cả Tổng kết. Món đã từng bán rồi ngừng thì không bao giờ quay về *chưa bán*.
- A4 — Mọi món, combo có từ trước migration giữ nguyên trạng thái đang có.
- A5 — Món *chưa bán* chưa chọn được vào combo, giống món đang ngừng hôm nay; ô chọn món không bày nó, và gọi thẳng cửa thì bị từ chối.
- A6 — Chủ repo thêm món, mở menu khách chưa thấy, bấm *Bắt đầu bán* rồi thấy. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau SMN-01, SMN-04, SMN-13. Người khác duyệt. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — `TestI032_MonMoiChuaBanRoiMoiBan`, `TestI032_ComboMoiChuaBanRoiMoiBan`: menu khách không có, gọi đơn và báo giá bị từ chối. `TestI032_DocMonChuaBanChiChuQuan`: `GET /menu-drafts` tính bằng chính hàm giá, chỉ chủ quán vào được. Quầy, gọi hộ và yêu thích đọc cùng mốc ngừng, mốc ẩn nên bị chặn sẵn.
- A2 — một chạm, không hỏi lý do, vết ghi *Bắt đầu bán*; bấm lần hai bị từ chối, vẫn một vết; combo bắt đầu bán được trong giờ bán. Những lần bán lại, hiện lại sau vẫn bắt buộc lý do.
- A3 — ô *Chưa bán* có số đếm riêng ở Sản phẩm và Combo; Tổng kết bỏ hẳn thứ chưa bán; `db/tests/i032_never_sold.sql`: đã bán thì không quay về được, kể cả sửa tay.
- A4 — trên bản chép dữ liệu thử, trạng thái của mọi món và combo trước và sau migration giống hệt nhau; migration không để vết. Lùi bị từ chối khi còn thứ chưa bán.
- A5 — `TestI032_ComboChuaBanTenVaMon`: gọi thẳng cửa bị từ chối `menu_item_discontinued`; ô chọn món không bày món chưa bán.
- A6 — đi thật ở 390 px: thêm món thì menu khách chưa có, bấm *Bắt đầu bán* thì có; combo cũng vậy. Chủ repo chưa bấm thử.
- Ax-3 — đo hai trang và hai ngăn ở 320, 390 (sáng, tối), 1360 px: không vi phạm, sau khi làm đậm chữ *Chưa có ảnh*.
- Đối chiếu thêm `I-032/9` (chưa bán mà đã lên đơn), lỗi cài `i032_11` kêu đúng câu ấy; `i032_10` cho tên combo trùng.
- Duyệt (`duyet`, 2026-12-30): soạn giá combo giữa giờ bán làm `I-032/6`, `I-034/6` kêu oan mãi. Đã sửa hai câu, ngày mẫu có thêm một combo đang soạn; với câu cũ ngày mẫu kêu, với câu mới im, hai lỗi cài vẫn kêu. Sửa thêm: trigger bỏ qua lệnh ghi thẳng cột mốc, nút *Đọc lại giá*, tài liệu.
- Còn lại: chưa có cách bỏ hẳn một món soạn dở, nó ở lại ô *Chưa bán*.

<a id="smn-15"></a>
## SMN-15 — Lời nhắc *combo cần xem lại giá* ở lại tới khi xử lý

**Vì sao.** `SMN-03` chỉ nói lúc đang đổi giá. Giá combo chỉ sửa được ngoài giờ bán, nên chủ quán đổi giá món lúc 9 giờ thì tới trưa đã quên. Bản mẫu chủ repo xem có danh sách này ở đầu trang Menu & giá, với hai nút *Giữ giá cũ* và *Sửa giá*.

**Đọc:** ADR-190 điểm 9 · [menu-gia.md][mg] §3 · bản mẫu, dòng *N combo cần xem lại giá* · bảng `record_revision` · `be/internal/combo/`, `be/internal/gia/sql/doc_combo.sql` (cách đọc bản trước qua vết).

**Được sửa:** migration mới (sổ quyết định giá), `combo/`, hợp đồng, ma trận quyền, trang Menu & giá và Combo, `quality/invariants.md`, test. **Không đụng:** giá combo: máy không bao giờ tự đổi (§8.9).

**Giữ nguyên:** I-032, I-034, I-018.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Ba chuyện đưa combo vào danh sách: giá gốc của một thành phần trong nó đổi, mức phụ thu món lẻ của lựa chọn nó đang có mức đổi, combo vừa hiện lại. Mỗi dòng nói vì sao, từ bao nhiêu thành bao nhiêu.
- A2 — So giá trị hôm nay với giá trị lúc chủ quán quyết giá combo ấy lần cuối: đổi giá món rồi đổi về như cũ thì combo tự ra khỏi danh sách.
- A3 — Đổi giá combo thì hết lý do giá gốc và lý do vừa hiện lại; đặt lại phụ thu thì hết lý do phụ thu. *Giữ giá cũ* xoá cả ba, làm được trong giờ bán, và ghi ai bấm lúc nào.
- A4 — *Hoàn tác* trong tám giây đưa combo về lại danh sách. *Giữ giá cũ* và *Sửa giá* nặng ngang nhau. Hai người cùng bấm không để hai kết quả trái nhau.
- A5 — Combo ẩn hoặc *chưa bán* không nằm trong danh sách. Lần đổi giá có trước khi cửa này chạy thì không nhắc: mở trang lần đầu, danh sách trống.
- A6 — Chủ repo đổi giá trứng chín trong giờ bán, hôm sau mở lại vẫn thấy dòng nhắc. Ax-1, Ax-2, Ax-3.
- A7 — Đổi số lượng, thêm hay gỡ thành phần của món lẻ thì combo có món ấy cũng vào danh sách nhắc (thêm 2026-12-30 theo lời duyệt ADR-190).

**Phiên.** L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau SMN-11, SMN-13. Người khác duyệt. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1, A2, A3, A7 — `TestI032_ComboCanXemGiaTheoVet`: giá gốc, phụ thu, số phần, thành phần thêm vào, vừa hiện lại, mỗi thứ nói từ bao nhiêu thành bao nhiêu; đổi về như cũ thì tự ra; đổi giá combo và đặt lại phụ thu xoá đúng phần của mình.
- A3, A4 — `TestI032_GiuGiaCuVaHoanTac`: giữ giá được giữa giờ bán, ghi người bấm; hai người cùng bấm chỉ một lần được ghi; hoàn tác đưa về đúng danh sách trước; giá combo không đổi. Test FE đo nút *Hoàn tác* tám giây.
- A5 — `TestI032_XemGiaKhongNhacChuyenCu`: không nhắc chuyện trước mốc migration; combo ẩn hay chưa bán không có mặt.
- A6, Ax-3 — đi thật trên dữ liệu thử: đổi Giò 9.000 thành 10.000đ thì sáu combo vào danh sách, giữ giá, hoàn tác đều đúng; hai trang ở 320, 390 (tối), 1360 px không vi phạm. Chủ repo chưa bấm thử.
- Đối chiếu `I-032/10` với lỗi cài `i032_12`; `db/tests/i032_combo_price_decision.sql`: sổ chỉ thêm, một lần giữ giá chỉ hoàn tác một lần. Lùi migration bị từ chối khi sổ đã có dòng.
- Còn lại: gỡ hẳn thành phần khỏi món lẻ chưa có cửa (SMN-17), nên lý do *gỡ thành phần* của A7 phải nối ở việc ấy (A8 của SMN-17).
- Duyệt (subagent `duyet`, 2026-12-30): nhập được sau khi sửa. Đã sửa: Gin chỉ ở `handler.go`; hoàn tác gặp mất mạng thì còn nút; món mới xếp vào combo chỉ so từ lúc vào (`TestI032_XemGiaChiThuDangCo`); giữ giá đợi cả lần gắn thành phần đang ghi dở (`TestI032_GiuGiaDoiLanDoiDangGhi`).

<a id="smn-16"></a>
## SMN-16 — Đọc lại các lần đổi giá

**Vì sao.** Khách hỏi vì sao hôm nay đắt hơn hôm qua thì không trang nào trả lời được, dù máy đã giữ ai đổi, lúc nào, từ bao nhiêu, vì sao.

**Đọc:** ADR-190 điểm 10 · [menu-gia.md][mg] §6 *Lịch sử giá* · bảng `record_revision` ở `db/migrations/20260928140000_nguoi_va_vet.up.sql` · T-174 (bảng vết không có chỉ mục theo dòng, từng làm chậm `GET /menu`).

**Được sửa:** đường đọc mới ở `be/internal/`, hợp đồng, ma trận quyền, ngăn đổi giá của món, lựa chọn, combo, test; chỉ mục nếu số đo cần. **Không đụng:** cách ghi vết.

**Giữ nguyên:** I-018; chỉ chủ quán đọc được, vì có tên người và lý do.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Cuối ngăn đổi giá có *Các lần đổi trước* của thành phần, lựa chọn hay combo ấy: ngày giờ Việt Nam, giá cũ, giá mới, lý do, người đổi; mới nhất trước; cũ hơn thì bấm *Xem thêm*.
- A2 — Lần sửa không đổi giá, như đổi tên hay đổi ảnh, không lọt vào. Test với một combo vừa đổi tên vừa đổi giá trong một lần lưu.
- A3 — Chưa đổi lần nào thì nói vậy. Người không phải chủ quán bị từ chối.
- A4 — Đo thời gian đọc với bảng vết cỡ một năm dữ liệu, ghi số vào entry.
- A5 — Chủ repo đổi một giá, mở lại ngăn thấy đúng lần vừa đổi. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (BE + hợp đồng, rồi FE), sau SMN-10, SMN-11. Người khác duyệt. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1, A2, A3 — `TestI018_LichSuGia`: giá cũ, giá mới, lý do, người, lúc đổi, mới nhất trước; lưu vừa đổi tên vừa đổi giá thì có, chỉ đổi tên thì không; trang sau không sót, không lặp; người thường nhận `owner_only`, thứ không có nhận 404. Ba test FE ở `menu-gia.test.tsx`: *Xem thêm*, chưa đổi lần nào, đọc hỏng thì form đổi giá vẫn dùng được.
- A4 — bảng vết 1.009.000 dòng, 1,2 GB, trong đó 3.000 dòng mỗi loại giá: mười lần đọc liền mất 1 tới 4 ms (lần đầu 18 ms, đĩa chưa ấm). Không thêm chỉ mục.
- A5, Ax-3 — đi thật: đổi giá Giò rồi mở lại ngăn, dòng đầu đúng là lần vừa đổi. Hai ngăn ở 320, 390 (sáng, tối), 1360 px không vi phạm. Chủ repo chưa bấm thử.

<a id="smn-17"></a>
## SMN-17 — Gỡ được thứ gắn nhầm vào món

**Vì sao.** Gắn nhầm một thành phần hay một nhóm lựa chọn vào món thì không gỡ được: khách trả tiền thứ không có, bếp làm thứ không ai gọi. Bản mẫu có nút gỡ ở *Bếp làm* và ô tích nhóm *Rau* ở *Khách chọn*.

**Đọc:** ADR-190 điểm 11 · ADR-142 (cách rút một món khỏi combo) · QD-50 · I-009, I-010 · mọi file SQL đọc `menu_item_component` và `menu_item_option_group` (`grep -rln` trong `be/internal/`, `db/reconcile/`).

**Được sửa:** migration mới (mốc rút trên hai bảng), `menu/`, `gia/`, `danhmuc/`, `tongket/` ở chỗ đọc suất, hợp đồng, câu đối chiếu I-010, hai phần của ngăn món, `quality/invariants.md`, test. **Không đụng:** đơn đã tạo, việc bếp đã sinh.

**Giữ nguyên:** I-004, I-009, I-010, I-013, I-018. Món còn bán phải còn ít nhất một thành phần.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Gỡ một trong hai thành phần, có lý do: menu khách, báo giá, việc bếp của lượt gọi **sau** không còn nó; đơn tạo trước giữ nguyên thành phần, giá và việc bếp.
- A2 — Đơn nhập bù cho ngày trước lúc gỡ vẫn tính theo món lúc ấy. Test tại đúng mốc gỡ.
- A3 — Gỡ thành phần cuối cùng bị từ chối, nói nên ngừng bán. Gỡ nhóm *Nhân* khỏi món còn phần nhận nhân bị từ chối.
- A4 — Gắn lại thứ vừa gỡ được. Combo có món ấy không vỡ: mức phụ thu của nhóm đã gỡ không còn tính, trang Combo nói ra điều đó.
- A7 — Gỡ trạm gắn nhầm khỏi một thành phần, có lý do: lượt gọi sau không sinh việc ở trạm ấy, việc đã sinh giữ nguyên; trạm cuối cùng thì không gỡ được (thêm 2026-12-30 theo lời duyệt ADR-190).
- A8 — Gỡ thành phần khỏi món lẻ thì combo có món ấy vào danh sách cần xem lại giá, nói gỡ thứ gì; gắn lại như cũ thì tự ra (nối từ A7 của SMN-15, thêm 2026-12-30 theo lời duyệt).
- A5 — *Bếp làm* đổi số lượng, thêm và gỡ trong **một** lần lưu với một lý do: hỏng một vế thì không vế nào ghi.
- A6 — Giá của mọi món, mọi combo đang có không đổi đồng nào sau migration: so toàn bộ bảng giá trước và sau. Chủ repo gắn nhầm rồi gỡ, thấy giá về như cũ. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau SMN-06. Người khác duyệt. **Nhận việc.** Claude Code · Opus, 2026-12-30, worktree `../lean_wt/smn`, nhánh `smn`.

**Kết quả** (2026-12-30, Claude Code):
- A1 — `TestI009_GoThanhPhanDonCuGiuNguyen`: gỡ rồi thì lượt gọi sau 5.000đ, không việc cho thứ đã gỡ; đơn cũ giữ nguyên thành phần, giá 10.000đ, việc bếp. Bấm hai lần chỉ một vết.
- A2 — `TestI009_NhapBuQuaMocGo`: nhập bù ngay trước một micro giây và đúng mốc gỡ, cho cả thành phần lẫn nhóm lựa chọn.
- A3 — `TestI009_GoThanhPhanDonCuGiuNguyen`, `TestI010_GoNhomGanNham`, `TestI010_HaiNguoiCungGo`: thành phần cuối, nhóm *Nhân* khi còn phần nhận nhân, và hai người cùng gỡ đều bị giữ lại; màn nói dùng *Ngừng bán*.
- A4, A8 — `TestI034_GoNhomKhoiMonTrongCombo`: combo giảm đúng mức của nhóm đã gỡ, `detached_option_groups` nêu tên nhóm, gắn lại thì mức cũ tính lại; gỡ thành phần thì combo cần xem lại giá, gắn lại như cũ thì tự ra.
- A5 — `TestI010_BepLamLuuMotLan`: bốn kiểu hỏng một vế, món không đổi gì; lưu được thì một lý do cho mọi dòng. Test FE: đổi, thêm, gỡ đi trong một lệnh.
- A7 — `TestI004_GoTramGanNham`: đơn cũ giữ hai trạm, đơn mới một trạm, trạm cuối không gỡ được, đổi trạm trong một lần lưu được.
- A6 — bản thử: `GET /menu` (mọi món, mọi combo) trước và sau migration giống nhau từng byte. Đi thật ở 390 px: gắn nhầm Giò vào Bánh cuốn, giá đổi; gỡ ra, giá về đúng như cũ.
- Lùi rồi lên lại: lược đồ trùng bản trước và bản sau. Ax-3: năm màn ở 320, 390 (sáng, tối), 1360 px không vi phạm. Chủ repo chưa bấm thử.
- Duyệt (`duyet`, 2026-12-30): một lỗi tiền, đổi thành phần đúng lúc có đơn thì khách bị tính cả thứ cũ lẫn thứ mới. Dựng lại được: ba phần 5.000đ ra 36.000đ. Đã sửa bằng cách khoá và kiểm hết rồi mới ghi, gỡ trước thêm sau, mốc nối liền; `TestI009_DoiThanhPhanTrungLucDatDon` đỏ với bản cũ. Sửa thêm: gắn nhóm sai báo ở ô `attach` như hợp đồng, ngăn trạm không gắn lại trạm người khác vừa gỡ, gợi ý mức combo có test cho thứ đã gỡ.

<a id="smn-18"></a>
## SMN-18 — Đổi tên lựa chọn, đổi lựa chọn mặc định

**Vì sao.** Gõ sai tên lựa chọn thì phải ẩn đi rồi thêm cái mới, và đặt lại mức ở mọi combo. Hết thịt thì không ẩn được *Thịt*, vì nó đang là mặc định mà không có chỗ đổi mặc định.

**Đọc:** ADR-190 điểm 12 · [topping.md][tp] §3 dòng 4, 5 · [shop-facts][sf] §4.6, §8.9 *QUẢN LÝ TOPPING* · `be/internal/menu/` · chỉ mục một mặc định mỗi nhóm của `menu_option`.

**Được sửa:** `menu/`, hợp đồng, ma trận quyền, trang Topping, migration nếu quyền ghi cột thiếu, test. **Không đụng:** hàm giá, tên và giá đã chụp trên đơn cũ.

**Giữ nguyên:** I-009, I-010, I-018; mỗi nhóm luôn có đúng một mặc định đang bật.

**Chưa rõ:** **U-178**, chủ quán có đổi được lựa chọn mặc định không và đổi thì có hiệu lực ngay giữa giờ bán không. Chưa có lời thì chỉ làm A1, A2, chưa vẽ nút đổi mặc định.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- A1 — Đổi tên có lý do: menu khách, bếp và quầy thấy tên mới từ lượt sau, đơn cũ giữ tên cũ, mức trong combo giữ nguyên.
- A2 — Trùng tên trong nhóm thì báo ở ô tên. Màn nào đang nhận ra nhân theo **tên** (`grep -rn` *Mộc nhĩ*, *Chay*, *Thịt* trong `fe/src/`) phải được liệt kê vào entry và kiểm từng chỗ, vì đổi tên có thể làm số của bếp sai ô.
- A3 — (sau U-178) Đổi mặc định có lý do, luôn còn đúng một mặc định kể cả khi hai người bấm cùng lúc; lựa chọn đã ẩn không làm mặc định được. Trước khi lưu, máy nói giá mặc định của món nào đổi, từ bao nhiêu thành bao nhiêu.
- A4 — (sau U-178) Đổi mặc định sang *Chay* rồi ẩn được *Thịt*; mai bật lại và đổi về. Chủ repo làm hết vòng ấy trên trang. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (BE + hợp đồng, rồi FE), sau SMN-08; A3, A4 chờ U-178. Người khác duyệt. **Nhận việc.**

**Bằng chứng A1, A2** (2026-12-30, Claude; A3, A4 còn chờ U-178 nên việc chưa tick):
- A1 — cửa `PUT /menu-options/{menu_option_id}` (`menu/doi_ten_lua_chon`). `TestI009_DoiTenLuaChonDonCuGiuTen`: cùng một combo đặt trước và sau khi đổi, đơn cũ giữ tên cũ, đơn mới và bảng Vận hành mang tên mới, tổng tiền bằng nhau. Trình duyệt: đổi *Thịt* thành *Thịt băm* thì `GET /menu` có tên mới, hết tên cũ; 320, 390, 1360 px sáng và tối không tràn, không chữ hay nút dưới ngưỡng.
- A2 — trùng tên, kể cả trùng lựa chọn đã ẩn, trả `409 menu_option_name_taken`, trang báo ở ô *Tên lựa chọn* (`topping.test.tsx`).
- A2, những chỗ trong `fe/src/` nhận nhân theo tên:

| Chỗ | Đổi tên thì sao | Xử lý |
|---|---|---|
| `chu-quan/_components/cot-van-hanh.ts` (*Thịt*, *Mộc nhĩ*, *Chay*), dùng ở Vận hành và trang theo dõi của khách | bánh rời ô riêng, sang *Khác* với tên mới | nói trước ở ngăn đổi tên |
| `luc-nay.tsx` `loaiThu` (*Quản lý hôm nay*) | bánh bị đếm vào *khác*, số bánh thiếu **hụt** | **sửa**: vẫn là bánh · `luc-nay.test.tsx` |
| `viec-tiep-theo.tsx`, `van-hanh.tsx` (tổng khi cộng thử) | cộng năm ô nên tổng **hụt** | **sửa**: đếm bằng `demBanh` · `van-hanh.test.tsx` |
| `van-hanh.tsx` (*Nhiều nhân còn thiếu*) | dòng ấy **thiếu** bánh nhân đổi tên | **sửa**: thêm phần nhân lạ · `van-hanh.test.tsx` |
| `dem-ban.tsx`, `tung-ban.tsx`, `ban/_components/theo-doi-mon.tsx` | ô riêng hết số, có dòng riêng cho nhân lạ, tổng đủ | có sẵn từ `VDB-01` |
| `components/shared/bo-soan-mon.tsx` (*Thịt*, *Mộc nhĩ*), `thuc-don-khach.tsx`, `lua-chon-the.tsx`, `yeu-thich/dung-dia.tsx` | cách chọn *nửa thịt nửa mộc nhĩ* của combo biến mất, chọn từng nhân vẫn được; khách đang chọn cách ấy đúng lúc đổi tên thì combo thêm vào ra **toàn mộc nhĩ** | nói trước ở ngăn đổi tên; **sửa**: `chiaNhan` theo lựa chọn khách đang thấy · `bo-soan-mon.test.ts` |
| Một bàn có lượt gọi trước và lượt gọi sau khi đổi tên | hai lượt chung một dòng theo mã lựa chọn, số đủ; cả dòng mang **một** tên, tên đứng trước theo thứ tự chữ, tới khi bàn đóng | để nguyên, chỉ kéo dài một lượt bàn |
| `components/shared/du-lieu-san-xuat.ts` (`tenHang`), màn sản xuất ở quầy | tra tên theo mã ở menu hiện tại nên việc của đơn cũ cũng hiện tên mới ngay, số không đổi | để nguyên, bếp và quầy cùng gọi một tên |
| *Thường*, *Nhiều nhân* của nhóm *Lượng nhân* (`thuc-don/`, `thuc-don-khach.tsx`, `yeu-thich/lua-chon.tsx`) | khách thấy đúng tên mới thay cho chữ *Vừa*, *Nhiều* | không cần; backend nhận *nhiều nhân* theo **tên nhóm** và mặc định, không theo tên lựa chọn |
| `components/shared/dem-thanh-phan.ts`, `chia-nhan.tsx` | theo tên nhóm *Nhân*, mà tên nhóm không đổi được | không ảnh hưởng |

**Duyệt A1, A2** (2026-12-30, subagent `duyet`): nhập được. Tìm ra ca *Mộc nhĩ và thịt* đang chọn lúc đổi tên và lời nhắc thiếu khi nhân chuyển sang ô riêng khác; cả hai đã sửa kèm test.

<a id="smn-19"></a>
## SMN-19 — Nghiệm thu bốn trang soạn menu

**Vì sao.** Từng bước xanh không chứng minh bốn trang nói cùng một số. Người làm bước này **không** viết bước nào ở trên.

**Đọc:** bản mẫu và năm file md, ADR-190, entry của mọi bước. **Được sửa:** chỗ lệch nhỏ kèm test; lệch lớn thì mở việc mới.

**Acceptance** (viết 2026-12-29, trước khi nghiệm thu):
- A1 — Đi hết ba câu chuyện trên trang thật, backend thật, database dùng xong bỏ, ở 390 px: *trứng tăng giá*, *thêm món ngày Tết*, *hết giò rồi có lại*. Ảnh từng chặng, và số tiền trên hoá đơn thật.
- A2 — Mọi tình huống trong bảng tình huống của năm file md có kết quả đúng cột *Nên xử lý thế nào*, hoặc có dòng nói vì sao khác.
- A3 — Bốn trang và menu khách luôn cùng giá, cùng trạng thái, cùng thứ tự. Mỗi việc trong bảng *Mỗi việc một trang* có đúng một chỗ sửa.
- A4 — Thử với 40 món, sáu danh mục, 25 combo: không trang nào giật, bảng giá vẫn đọc được. Bộ đối chiếu invariant sạch.
- A5 — Chủ repo thêm một món thật từ đầu tới lúc khách gọi được, bằng điện thoại, không cần ai chỉ. Lane đóng, file chuyển vào `work/backlog_done/`.

**Phiên.** L1 · Opus high, người không viết các bước trên, sau mọi bước SMN. **Nhận việc.** Claude Code · Opus, 2026-12-31, worktree `../lean_wt/smn19`, nhánh `smn19`. A1 tới A4 xong; A5 chờ chủ repo, lane chưa đóng vì `SMN-18` còn chờ U-178.

**Bằng chứng A1–A4** (2026-12-31, Claude; trang thật, backend thật, database bỏ đi `smn19_thu`; script và ảnh ở `../lean_wt/_claude_logs/SMN-19/`):

- A1 — ở 390 px, mỗi chuyện đi tới hoá đơn đã thu:
  - *Trứng tăng giá:* gõ 90.000 thì máy hỏi lại; giá mới 9.000 · 10.000 · 11.000; máy nêu hai combo chưa đổi theo. Bàn 03 thu 35.000đ. Hết giờ bán, sửa *Suất trứng chín* lên 21.000đ và *Giữ giá cũ* combo kia thì hết nhắc, menu khách theo giá mới.
  - *Thêm món ngày Tết:* nhóm *Đặc sản*, món *Bánh chưng rán* hai trạm, có nhân; khách chỉ thấy sau *Bắt đầu bán*; combo *Suất Tết* 28.000đ cạnh giá mua rời 30.000đ. Bếp có việc ở cả hai trạm. Bàn 04 thu 46.000đ.
  - *Hết giò rồi có lại:* máy nêu bốn combo nghỉ theo; khách hết thấy, giỏ mở từ trước bị từ chối kèm tên món; bán lại thì menu trở về y như trước. Bàn 06 thu 34.000đ.
- A2 — 41 dòng của năm file đã đi thử. Đúng cột *Nên xử lý thế nào*, trừ các dòng dưới.

| Dòng | Lệch gì | Xử lý |
|---|---|---|
| `menu-gia.md` dòng 4 | đổi giá giữa giờ bán không nhắc lượt gọi sau mới tính giá mới | **sửa**, cả Topping · `menu-gia.test.tsx` |
| `combo.md` dòng 5 | ngăn xem combo không nêu tên nhân chưa đặt mức, chỉ *Sửa combo* nêu | **sửa** · `combo.test.tsx` |
| `combo.md` §5 | trang Combo thiếu *Xem như khách* | **sửa** · `combo.test.tsx` |
| `topping.md` dòng 4 | nói vì sao không ẩn được *Thịt*, chưa đổi được mặc định | chờ U-178, `SMN-18` A3, A4 |
| `topping.md` dòng 6 | nói rõ rau không tính tiền và không cho đặt mức, chặt hơn đề xuất | giữ, đúng ý dòng ấy |

- A3 — 39 món, 25 combo: thứ tự, giá mặc định ở Sản phẩm, Combo, Menu & giá khớp `GET /menu` và tính thử; menu khách đủ món, đủ combo; combo cần xem lại giá giống nhau ở hai trang. Ngăn của từng trang chỉ có nút của việc thuộc trang ấy; Sản phẩm dẫn sang Menu & giá để đổi giá. *Sửa combo* mở được từ Menu & giá, vẫn là một ngăn.
- A4 — 39 món đang bán và một món chưa bán, sáu danh mục, 25 combo. Gõ tìm mười chữ dưới 0,2 giây, không việc nào chặn trình duyệt; bốn trang ở 320, 390, 1360 px, năm lượt sáng và tối, không vi phạm Ax-3. **Chỗ chậm:** mở Menu & giá 3–5 giây trên bản dev, vì `GET /menu` chậm ⇒ `T-610`. Bộ đối chiếu sạch, trừ `I-008/1` kêu đúng bốn đơn tôi đặt lúc 16 giờ khi cho backend giả giờ bán.
- Ax-4 — ba dòng ở khung FE §2 viết lại theo thứ vừa sửa; các dòng khác khớp trang thật.

**Lỗi tìm thấy ngoài bảng tình huống:**
- Khách mở menu đúng lúc chủ quán lưu thì nhận 409, hoặc menu trộn hai bản (F-099). **Sửa** · `TestI013_MenuLaMotBanDuChuQuanLuuXenGiua`. Chạy thật: 146 lần lưu xen 15 lượt mở, không còn 409; một lượt quá hạn 5 giây lúc máy tải nặng ⇒ `T-610`.
- Món mới có nhân: hai nhân ra hai dòng cùng tên ở ngăn của bếp. **Sửa** · `so-tren-the.test.ts`. Trứng cũng vậy nhưng nhãn dùng nhiều màn ⇒ `T-611`.
- *Thêm món*: tích trạm rồi mà lời báo thiếu trạm còn nằm đó. **Sửa** · `san-pham.test.tsx`.

**Các chỗ phiên trước để ngỏ:**
- F-098 có thật, dựng lại được ⇒ `T-612`.
- `I-004/2` kêu oan khi gắn hay gỡ trạm trúng lúc đang duyệt: **sửa**, ngày mẫu có ca giữ (câu cũ kêu tám dòng, câu mới không, lỗi cài vẫn bắt).
- Món đã rút khỏi combo: có test giữ, `TestI034_MenuBoMonDaRutKhoiCombo`; code vốn đúng.
- Chữ *11:00* viết cứng: để nguyên. Nó khớp giờ bán ở `shop-facts.md` §1; máy chủ chưa trả giờ này cho màn. Đổi giờ bán thì tìm `11:00` trong `fe/src/`.
- Database máy dev đã ở migration mới nhất, không có combo trùng tên, nhóm *Nhân* đúng tên. Database thật của quán nếu là máy khác thì phải xem lại trước khi chạy.

**A5 — chủ repo tự bấm** (mở trang trên điện thoại: [ket-boi-iphone.md](../docs/command/ket-boi-iphone.md)): *Trang khác* → *Sản phẩm* → *Thêm món*; gõ tên, chọn danh mục, *Tiếp*; chọn *Thứ bếp đang làm*, hoặc *Thứ mới* rồi ghi tên, giá gốc, tích trạm, *Cho vào món*; *Tiếp*;
soát phần khách được chọn và trạm, *Lưu món*; xem giá, *Bắt đầu bán*; đóng ngăn, *Xem như khách* thấy món. Trong giờ bán, 06:00 tới 11:00, mở menu một bàn gọi thử, duyệt ở *Vận hành* và thấy việc của món ấy.

[mau]: ../docs/product/4-fe/thiet_ke/styke/ban-hang/ban-hang.html
[sp]: ../docs/product/4-fe/thiet_ke/styke/ban-hang/san-pham.md
[luat]: ../docs/product/4-fe/thiet_ke/styke/ban-hang/san-pham.md#luat-chung
[cb]: ../docs/product/4-fe/thiet_ke/styke/ban-hang/combo.md
[tp]: ../docs/product/4-fe/thiet_ke/styke/ban-hang/topping.md
[mg]: ../docs/product/4-fe/thiet_ke/styke/ban-hang/menu-gia.md
[dm]: ../docs/product/4-fe/thiet_ke/styke/ban-hang/danh-muc.md
[sf]: ../master_plan/shop-facts.md
[adr]: ../docs/decisions.md
[khung]: ../docs/product/4-fe/01-khung-fe.md
[api]: ../docs/product/3-be/openapi.yaml
