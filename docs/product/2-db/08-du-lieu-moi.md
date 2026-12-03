# Dữ liệu mồi — menu thật, bàn, trạm của thành phần, hàng mua vào

Pha 2 · bước `P2-10` · viết 2026-09-28 (Claude Code); bổ sung `P2A-06` 2026-10-01 (Codex thi công,
Claude Code duyệt). Tên file đúng đề xuất của kế hoạch pha 2 §5.

**Dữ liệu mồi không nằm trong một file dữ liệu nào.** Nó được **sinh lúc chạy** bởi
[`db/seed/seed.pl`](../../../db/seed/seed.pl), đọc thẳng
[`master_plan/shop-facts.md`](../../../master_plan/shop-facts.md) §1 · §3 · §4 · §5.3 · §8.4 rồi in ra
SQL. Danh mục hàng mua vào và đơn vị cũng đọc lúc chạy, không cất danh sách thứ hai. Không file nào dưới
`db/` hay `docs/product/2-db/` mang một con giá, một mức phụ thu, một số lượng thành phần hay số bàn
của quán — kể cả file này (**ADR-001**, `work/findings.md` **F-001**). Chủ quán đổi giá ở owner ⇒
lần dựng sau mang giá mới, không có bản thứ hai nào để trôi.

**File này KHÔNG sở hữu:**
- **giá, thành phần suất, phụ thu, danh sách món, số bàn, trạm, hàng mua vào và đơn vị** — `master_plan/shop-facts.md` §1 ·
  §3 · §4 · §5.3 · §8.4;
- **chỗ cất** — các file lát: [`02-luoc-do-ban-hang.md`](02-luoc-do-ban-hang.md) (bàn, mã QR),
  [`03-luoc-do-menu-gia.md`](03-luoc-do-menu-gia.md) (bảy bảng menu),
  [`05-luoc-do-san-xuat.md`](05-luoc-do-san-xuat.md) (trạm của thành phần),
  [`12-luoc-do-nguyen-lieu.md`](12-luoc-do-nguyen-lieu.md) (hàng mua vào); tên · kiểu · ràng buộc
  thắng ở file migration (**ADR-053** luật 2);
- **hàm tính giá** — pha 3. Phép cộng ở §3 chỉ chứng minh dữ liệu **đủ** cho hàm ấy.

---

## 0. Cách chạy

`./scripts/db-check.sh` (`QC-07`) dựng dữ liệu mồi ở **bước 4**, sau mọi test (các test chạy trên
database rỗng), rồi tính lại các ca giá của `shop-facts.md` §4.8. Vào database làm việc — **một lần**,
ngay sau khi chạy migration trên database rỗng; bộ SQL không chạy lại được trên chính nó (tên món,
tên bàn là khoá duy nhất):

```text
docker compose up -d --wait db && docker compose run --rm migrate
perl db/seed/seed.pl | docker compose exec -T db psql -X -v ON_ERROR_STOP=1 -U shop_owner -d banhcuon
```

Bộ SQL là **một giao dịch** và ghi bằng vai **`shop_app`** (`QC-03`) — vai hệ thống dùng, không phải
vai dựng lược đồ: dữ liệu mồi đi đúng đường quyền mà dữ liệu thật sẽ đi.

---

## 1. Dựng gì, tra ở đâu

| Bảng | Đọc từ owner | Cách đọc |
|---|---|---|
| `dining_table` | §1 dòng *Số bàn* | một bàn mỗi số, tên `1`…*N* — §1 chốt bàn mang tên theo số, không khu, không tên khác |
| `qr_code` | — | mỗi bàn một mã, sinh **qua** `qr_code_issue` (`I-023`, `02-luoc-do-ban-hang.md` §2 hàng `I-023`), không chèn thẳng |
| `menu_component` | §4.2 | một hàng một họ thành phần; giá gốc là cột *Chay* (§4.6 luật 2); *nhận nhân* khi ba cột giá không bằng nhau |
| `option_group` · `menu_option` | §4.4 bảng đầu · §4.6 luật 8 | tên nhóm là chữ đậm của cột *Nhóm tuỳ chọn*; phụ thu là cột *Món lẻ* — mức cho **mỗi** phần nhận nhân (§4.4 câu dưới bảng, §4.6 luật 5); cờ mặc định đọc từ luật 8 (`T-169`) |
| `option_group_prerequisite` | §4.4 cột *Nhóm tuỳ chọn*, cụm *khi … ≠ …* | tập điều kiện = mọi lựa chọn của nhóm được nhắc, trừ lựa chọn sau dấu ≠ (§4.6 luật 3) |
| `menu_item` | §4.9 cột *Chủ quán gọi tên* — **chỉ nhóm Món lẻ** (sáu hàng, 2026-10-25 T-250 · ADR-129) | mỗi hàng một dòng menu `menu_item`; tên hiển thị ở §2. Bảy hàng nhóm *Combo* không vào bảng này — xem ba hàng `menu_combo*` dưới |
| `menu_item_component` | §4.5 cột *Bếp làm ra* — chỉ các dòng tương ứng với sáu Món lẻ | *số · loại từ · tên*, nối bằng ` + `; tên nối về họ thành phần của §4.2. Bảy dòng combo không có `menu_item_component` — thành phần của chúng nằm ở `menu_combo_item` theo suất con |
| `menu_item_option_group` | §4.4 · §4.8 ca 12 · ca 17 | mọi nhóm của §4.4 gắn cho `menu_item` có **ít nhất một** phần nhận nhân; dòng không có phần nào (giò bán rời, canh) không mang nhóm nào — trừ nhóm mang cụm *(chỉ cho <dòng menu>)*, gắn cho **đúng** dòng ấy và không dòng nào khác: nhóm *Rau* chỉ cho canh bánh cuốn (2026-10-26 T-255) |
| `menu_combo` | §4.9 cột *Chủ quán gọi tên* — **chỉ nhóm Combo** (bảy hàng, 2026-10-25 T-250 · ADR-129) | mỗi hàng một dòng menu `menu_combo`; giá `price_vnd` đọc cột *Chay* của §4.3 (26.000 cho ba Đầy đủ · 21.000 cho Suất giò · 20.000 cho ba Suất trứng) — là giá *khi mọi suất con cùng một nhân* (§4.9 đoạn 2026-10-25). Mô hình giá: giá combo + Σ phụ thu mỗi suất, không nhân `menu_combo_item.quantity` (backend tự nhân — `be/internal/gia/service.go:324`, §8.9 lượt tám vế 3) |
| `menu_combo_item` | §4.5 cột *Bếp làm ra* nối về Món lẻ | mỗi suất con của một combo nối tới một hàng `menu_item` của sáu Món lẻ: Combo *Đầy đủ* = 3× bánh cuốn + 1× bánh trứng (chín · tái · vàng theo combo) + 1× giò bán rời; Suất giò = 4× bánh cuốn + 1× giò bán rời; Suất trứng = 4× bánh cuốn + 1× bánh trứng. `quantity` lưu đúng số suất con, không nhân vào mức phụ thu |
| `menu_combo_item_option_surcharge` | §4.4 cột *Combo* · §4.6 luật 5 | mức phụ thu **theo từng cặp (suất con, lựa chọn)**: bánh cuốn và bánh trứng mang nhóm *Nhân* (+1.000 mỗi suất) và nhóm *Lượng nhân* (+1.000 mỗi suất); giò bán rời không nhận nhân nên không có hàng nào. Mức lưu mỗi suất, không nhân `quantity`. Ca 15 §4.8 *trộn nhân giữa suất con* (bánh cuốn=Thịt Thường, bánh trứng=Chay ⇒ 29.000) là ca canh của mô hình này (2026-10-25 T-251) |
| `menu_component_station` | §5.3 khối ví dụ · §3 | mỗi dòng *trạm │ thứ* nối *thứ* về họ thành phần; dòng không nối được (nước chấm) là việc cấp đơn, không thuộc thành phần nào |
| `supply_item` | §8.4 danh sách 2026-09-06 và bảng *Hàng mua vào* | nối các dòng của đoạn danh sách tới dòng trống, đọc chuỗi nguyên văn trong `*"…"*`, tách bằng `, `; đọc cột *Hàng mua vào* và *Đơn vị mua* của bảng; gộp theo §2, tên chỉ có trong danh sách cũ mang đơn vị `NULL`; không dựng con số ngày hay thêm người cho lát này |

**Kiểm chéo hai owner lúc đọc.** Ba cột giá của §4.2 phải bằng *giá chay + phụ thu §4.4* của từng
tổ hợp nhân · lượng nhân; lệch ⇒ bộ dựng dừng và in hai con số. Đây là cùng một luật (§4.6 luật 1 ·
2 · 5) viết ở hai bảng, và lúc hai bảng cãi nhau thì không phiên nào được chọn hộ bên đúng.

**Owner đổi hình ⇒ FAIL, không dựng nửa chừng.** Bộ dựng dừng (exit 1, in chỗ hỏng) khi: một hàng
§4.9 chưa có trong bảng ánh xạ của nó hoặc bảng ánh xạ có hàng mà §4.9 không còn; một phần ở §4.5
không nối được về §4.2; một thành phần không xuống trạm nào; một ô tiền không đọc được thành số.

---

## 2. Phiên chọn 2026-09-28 — chưa có lời chủ repo

Các lựa chọn ban đầu ngày 2026-09-28; bổ sung ngày 2026-10-01.
Đổi được bằng một lần sửa bộ dựng kèm lý do ở đây, trước khi code pha 3 dựa vào nó.

- **Ba loại trứng là ba thành phần**, cùng giá vì cùng một hàng §4.2 (gỡ hàng *trứng chín / tái /
  vàng* ở `03-luoc-do-menu-gia.md` §5). Lý do: khoá gom của bếp là *thành phần + loại nhân + lượng
  nhân* (`05-luoc-do-san-xuat.md` §1); một thành phần *trứng* duy nhất thì trứng tái và trứng chín
  cùng nhân sẽ gộp vào một mẻ, trong khi §5.3 in *Trứng tái ×2* thành một dòng riêng. Bị loại: *một
  thành phần, loại trứng là một nhóm tuỳ chọn* — §4.4 không có nhóm ấy, và dựng thêm một nhóm là
  thêm một luật mà owner không viết.
  **Chủ repo xác nhận 2026-09-30**, nguyên văn: *"ba loại trứng này là 3 quả khác nhau. 1 suất
  trứng khách có thể gọi suất trứng tái, trứng chín hoặc trứng vàng"* — gạch này không còn là phiên
  chọn. Hai gạch dưới vẫn là phiên chọn.
- **Trạm của trứng chín và trứng vàng đọc theo trứng tái.** Khối §5.3 chỉ in trứng tái; §3 ghi trạm
  `trang_banh` *làm trứng* không phân loại, nên bộ dựng gán trạm theo **họ** thành phần, không theo
  từng loại. Đây là **suy ra**, không phải lời chủ quán.
- **Tên dòng menu** lấy lời chủ quán ở §4.9 (*đầy đủ trứng chín*…), viết hoa chữ đầu; hai dòng lấy
  tên ở §4.3 vì lời §4.9 ngắn hơn một tên món: *Giò bán rời* (chủ quán gọi *giò*, trùng tên thành
  phần) và *Bánh cuốn*. Bảng ánh xạ ở đầu `db/seed/seed.pl` chỉ giữ **tên**, không con số nào, và
  được đối chiếu hai chiều với §4.9 mỗi lần chạy.
- **Kỳ vọng của các ca giá đọc thẳng từ bảng §4.8**, không gõ lại; tên món của ca nối về dòng menu
  qua cùng bảng ánh xạ.
- **Phiên chọn 2026-10-01 (Claude Code), chưa có lời chủ repo:** tên sau khi bỏ khoảng trắng đầu/cuối và bỏ hoa thường (`lc`) bằng nhau thì gộp, lấy tên hiển thị và đơn vị của bảng; tên khác nhau giữ riêng, không gộp theo nghĩa. Ô đơn vị bỏ phần ghi chú trong ngoặc ở cuối và khoảng trắng đầu/cuối. Tên chỉ có ở danh sách 2026-09-06 viết hoa chữ đầu (`ucfirst`), đơn vị để `NULL`, không tự gán.

---

## 3. Bằng chứng

`./scripts/db-check.sh`, 2026-09-28, trên database rỗng dựng từ số 0: dựng xong mọi bảng ở §1 (số dòng từng bảng in
ở output), mỗi bàn đúng một mã hiện hành; rồi **mọi** ca của §4.8 khớp từng đồng — ca 11 ra *từ chối*, ca 13 ra một dòng 0đ vẫn có
mặt. Output nguyên văn dán ở `work/backlog_done/backlog_DB.md` → `P2-10` *Bàn giao*.

Bổ sung `P2A-06` (2026-10-01): bước 4 đối chiếu `perl db/seed/seed.pl --supply-names`
với tên trong database bằng `comm -3` trên hai danh sách đã `sort`; rỗng mới PASS,
lệch thì FAIL và in cả hai danh sách. Số hàng và số hàng chưa có đơn vị lấy từ database.

Bổ sung `T-169` (2026-10-11, **ADR-094**): bộ dựng đọc **mặc định của nhóm** từ §4.6 luật 8 — mỗi nhóm
lấy cụm *"chữ đầu tên nhóm + tên lựa chọn"* dài nhất trong câu luật — và bật cờ `menu_option.is_default`
của đúng lựa chọn ấy; không tên lựa chọn nào viết trong script. Bước 4 so `perl db/seed/seed.pl
--defaults-tsv` với cờ trong database bằng `comm -3`, như tên hàng mua vào.

**Biết kêu** — cùng lệnh, chạy trên một bản sao hỏng của owner (biến môi trường `SHOP_FACTS`, chỉ để
thử; mặc định luôn là owner):

| Làm hỏng | Kết quả |
|---|---|
| §4.5 suất giò bớt một bánh | ca 8 **lệch**, `db-check: FAIL` — dữ liệu mồi sai thì ca giá đỏ, **không** sửa ca |
| §4.2 một ô giá không còn bằng chay + phụ thu §4.4 | bộ dựng dừng, in hai con số |
| §4.9 thêm một món chưa ánh xạ | bộ dựng dừng, gọi tên món |
| §5.3 bỏ dòng giò | bộ dựng dừng: *Giò không xuống trạm nào* |
| §8.4 mất đoạn danh sách 2026-09-06 | stderr chỉ chỗ hỏng, exit 1, stdout rỗng |
| §8.4 mất bảng *Hàng mua vào* | stderr chỉ chỗ hỏng, exit 1, stdout rỗng |
| §8.4 một ô *Đơn vị mua* rỗng | stderr gọi tên hàng thiếu đơn vị, exit 1, stdout rỗng |
| §8.4 tên lặp trong cùng một danh sách sau `lc` và bỏ khoảng trắng đầu/cuối | stderr gọi tên lặp và danh sách, exit 1, stdout rỗng |
| §8.4 thêm một hàng hợp lệ, tên mới vào bảng (ca không hỏng) | `--supply-names` thêm đúng một dòng; không khoá số hàng trong code |
| §4.6 luật 8 nêu một nhân không có ở §4.4 (*nhân Bò*) | bộ dựng dừng, gọi tên nhóm và câu luật, exit 1 (`T-169`) |
| §4.6 luật 8 mất chữ *mặc định* · không nêu nhóm nào | bộ dựng dừng, in câu luật, exit 1 (`T-169`) |
| §4.6 luật 8 đổi sang *nhân Thịt + mộc nhĩ* (ca không hỏng) | `--defaults-tsv` ra *Nhân = Thịt + mộc nhĩ* — cụm dài nhất thắng, *Thịt* không ăn mất tên dài hơn (`T-169`) |

---

## 4. Chỗ trống có tên

| Chỗ trống | Hôm nay đứng thế nào | Ai gỡ |
|---|---|---|
| **Người** — bốn vai, chủ quán (`shop-facts.md` §3) | **dựng 2026-09-28 (`P2-08`)**: một người cho mỗi dòng bảng *Vai* của §3, đọc lúc chạy, cộng chủ quán (`is_owner`); tên hiển thị là **tên vai** — quán chưa khai tên ai. Chủ quán là người thao tác lúc cấp mã QR (U-062). *Ai đứng trạm nào* không mồi: chỉ quầy có mốc đổi, và POS khai lúc bán thật | `P2-08` — xong; tên người thật là việc của quán |
| **Đơn vị mua của các tên chỉ có ở danh sách 2026-09-06** | để trống (`NULL`); câu hỏi ở `work/backlog_done/admin-questions.md` B12. Lời chủ quán 2026-09-30 cho các tên ấy còn là **bản nháp ở B12, chưa về owner** nên bộ dựng không đọc; về bảng *Hàng mua vào* của §8.4 thì lần dựng sau tự mang đơn vị | chủ quán qua owner §8.4 |
| **Số chỗ ngồi của bàn** (§1) | không cột nào cất; dữ liệu mồi không dựng | — cần thì một migration mới |
| **Giá giò bán rời** (`S-9`, §7.2) | đã được chủ repo xác nhận 2026-10-23; không còn ô ⚠. Bộ dựng tiếp tục đọc giá từ owner | đã có lời |
| **Bắt buộc chọn một nhân** (§4.4 · §4.6 luật 7) | không cất (`03-luoc-do-menu-gia.md` §5); cửa của `P3-06` giữ. **Mặc định Thịt · Thường** (luật 8) **dựng từ 2026-10-11** — xem §3 bổ sung `T-169` | `P3-06` · `T-169` |
| **Lượt chỉ sửa `shop-facts.md`** không gọi bộ kiểm | cổng coi file `.md` là tài liệu và bỏ qua `verify.sh`, nên đổi giá ở owner **không** tự chạy lại các ca giá | lượt sửa giá chạy tay `./scripts/db-check.sh` |
| **Dựng lại trên database đã có dữ liệu** | không làm được — chỉ vào database rỗng | `P2-09` (thứ tự dựng lại từ số không) |

---

## 5. Bước sau đọc gì ở đây

| Bước | Lấy gì |
|---|---|
| `P2-11` | bộ đối chiếu chạy trên database **sau bước 4** của `db-check.sh` ⇒ phải ra 0 dòng trên dữ liệu mồi |
| `P2-13` | ba scenario dựng đơn trên menu này, không tự gõ món |
| `P2-08` | **xong 2026-09-28** — §4 hàng *Người*; [`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md) |
| pha 3 | §2 — ba loại trứng là ba thành phần; hàm tính giá phải ra đúng mọi ca của §4.8 như §3 |


## Dữ liệu thử của máy dev (T-236, 2026-10-23)

Theo phiếu giao việc của Claude, bộ [du-lieu-thu.pl](../../../db/seed/du-lieu-thu.pl)
chỉ giúp giao diện có dữ liệu hiện, **không phải sự thật của quán**.
Bổ sung T-242 (2026-10-24): bộ dựng đọc cột *Nhóm trên menu* §4.9 qua
`seed.pl --menu-groups-tsv`, dùng chung ánh xạ tên dòng menu của seed chính.
**Bổ sung T-250 (2026-10-25, ADR-129)**: bộ dựng chính (`seed.pl`) đã chuyển
bảy hàng nhóm *Combo* từ `menu_item` sang `menu_combo` + `menu_combo_item` +
`menu_combo_item_option_surcharge` — xem ba hàng mới ở §1 bảng *Dựng gì, tra ở đâu*.
Tính tới 2026-10-25, bộ seed chính nạp **sáu `menu_item` (Món lẻ) + bảy `menu_combo`
(Combo)**; tổng *dòng menu* chủ quán gọi tên vẫn là mười ba (đếm lại bảng owner khi
thay đổi). Nhóm hợp lệ đọc từ lời chốt *đứng trên/dưới* ngay trong §4.9; thiếu nhóm,
nhóm lạ hoặc tên món không khớp thì dừng.
Bộ `du-lieu-thu.pl` chỉ chèn **một danh mục Món lẻ** gồm sáu dòng `menu_item`; **không**
còn chèn *Combo ghép món (thử)* vì bảy combo thật đã có sẵn ở seed chính và trang Combo
đọc từ `menu_combo` (T-244 · T-251 · ADR-129). Chạy `make seed` rồi `make seed-thu`;
đã có danh mục thì báo bỏ qua, không nhân đôi.
Tên tự đặt có dấu `(thử)`; lượng sổ, tiền chi và ngày công chỉ là số minh hoạ.
Mọi lần ghi dùng `shop_app` trong một giao dịch với chủ quán là người thao tác; lỗi thì rollback.
Bước kiểm trong `scripts/db-check.sh` dựng hai lượt, đếm các bảng rồi rollback để giữ nền cho scenario.
