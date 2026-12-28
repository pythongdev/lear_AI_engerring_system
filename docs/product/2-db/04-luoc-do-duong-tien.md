# Lược đồ lát đường tiền — hoá đơn, thu chia phương thức, nợ, hoàn tiền, trả trước, tiền đầu két

Pha 2 · bước `P2-06` · viết 2026-09-28 (Claude Code). File này **thêm** một tên vào hàng *Schema* của
`CLAUDE.md` §2; nó không ghi đè lát nào trước nó (`master_plan/DB_master_plan_banh_cuon_ba_thanh.md`
§6, *Chạy song song được*).

**Bản nào thắng** (`docs/decisions.md` **ADR-053** luật 2): tên bảng · tên cột · kiểu · ràng buộc
thuộc file migration
[`db/migrations/20260928120000_duong_tien.up.sql`](../../../db/migrations/20260928120000_duong_tien.up.sql).
File này giữ **ý định, lý do và ánh xạ** sang `I-0xx` / `YC-xx`. Nó nhắc tên bảng và tên ràng buộc
để trỏ, **không** chép lại kiểu hay điều kiện thành bản thứ hai (**F-001**). Hai bản lệch nhau ⇒ một
dòng `F-XXX`, không lặng lẽ sửa bên nào.

**File này thay thế** [`architecture.md`](../1-system-design/architecture.md) **§12.3** — mục pha 1
tự khai là *đề xuất gửi sang pha 2* cho phần nợ. Sáu thứ phải cất và ba ràng buộc của §12.3 có chỗ ở
§2 dưới đây; hình dạng thì **khác** (§1, lý do ở hàng `bill`), đúng quyền §12.3 để lại cho pha 2.

**File này KHÔNG sở hữu:**
- **luật nghiệp vụ và tầng bảo vệ** — `quality/invariants.md` và
  `docs/product/1-system-design/03-bao-ve-invariant.md`. Lát này **thi hành** tầng đã chốt, không
  nâng, không hạ (**ADR-050** luật 1);
- **ai bấm, chỗ đứng lúc bấm, vết của một lần sửa** — `P2-08` (§5);
- **quyền theo vai** — ai được hoàn, ai được ghi nợ — pha 3 (**ADR-035**); lát này chỉ để lại đủ vết
  để hỏi câu ấy sau;
- **câu truy vấn đối chiếu** chạy mỗi tối — `P2-11`, [`09-doi-chieu-bat-bien.md`](09-doi-chieu-bat-bien.md). Các câu ở cuối file test là bằng
  chứng lát này đọc ra được, không phải bộ đối chiếu;
- **cất bằng gì** — [`01-quy-uoc-du-lieu.md`](01-quy-uoc-du-lieu.md); **dựng và kiểm bằng gì** —
  [`10-quy-uoc-code.md`](10-quy-uoc-code.md).

---

## 0. Cách đọc

Cùng hai nguồn như §0 của [`02-luoc-do-ban-hang.md`](02-luoc-do-ban-hang.md): **owner** (dịch một câu
đã chốt) · **phiên chọn 2026-09-28** (lựa chọn thiết kế của lượt này, **chưa có lời chủ repo** — đổi
được bằng một migration mới kèm lý do ở đây, trước khi code pha 3 dựa vào nó).

**Bằng chứng** của mỗi hàng ở §2 là một file ở `db/tests/`, chạy trong `./scripts/db-check.sh`
(`QC-07`). Vì bộ kiểm bọc mỗi file trong `ROLLBACK`, ràng buộc **hoãn tới `COMMIT`** không bao giờ tự
chạy trong test — nên mọi test của lát này ép chúng bằng `SET CONSTRAINTS … IMMEDIATE`, và mỗi kịch
bản đúng kết thúc bằng `SET CONSTRAINTS ALL IMMEDIATE`.

**Một ý xuyên cả lát — mỗi lần tiền đổi tay là một dòng, và mỗi phương thức là một cột.** Quán có
đúng hai phương thức (`master_plan/shop-facts.md` §1). Một lần thu cất hai phần của nó thành **hai
cột trên cùng một dòng**, không thành hai dòng: nhờ thế *tổng khớp* là một điều kiện kiểm trên một
dòng (tầng 1), *mọi phần chung một mốc* (`YC-19`) đúng theo cấu tạo, và *các phần cùng sống hoặc cùng
chết* (`I-015` tầng 2) là chuyện của một lệnh ghi. Phương thức thứ ba là một migration, không phải
một giá trị mới — đúng với một danh sách mà owner giữ đóng. Cái giá: lần **hoàn** — chỉ có một số tiền
— mang phương thức bằng mã (`method_code`), nên một lần hoàn trả bằng hai phương thức là hai dòng.
*Phiên chọn 2026-09-28.*

---

## 1. Bảy bảng — mỗi bảng giữ gì, và vì sao có nó

| Bảng | Giữ gì | Vì sao là một bảng riêng · nguồn |
|---|---|---|
| `bill` | **hoá đơn** — lần đóng **một** đơn vị tính tiền (một phiên bàn **hoặc** một đơn lẻ) và lần thu của lần đóng ấy: số phải trả, phần tiền mặt, phần chuyển khoản, phần trả trước thành doanh thu (theo phương thức đã nhận), phần **nợ** và **ai nợ**, mốc tính tiền | owner: `02-thoi-gian-ngay-ban.md` §2 (*bán = đóng đơn vị tính tiền, kể cả hoá đơn ghi nợ*), `I-002` · `I-005` · `I-014` · `I-015`. **Nợ nằm ở đây, không ở một bảng nợ riêng** — phiên chọn 2026-09-28: *thu thiếu thì phần thiếu là nợ* là một phép cộng **trên cùng một lần đóng**, và chỉ một điều kiện kiểm trên một dòng giữ được nó ở tầng 1. Khoản nợ vẫn có vòng đời riêng (`YC-09`): hoá đơn sống sau khi phiên đóng, và lần thu nợ là một dòng khác |
| `debt_collection` | **lần thu nợ** — thu khoản nợ của hoá đơn nào, tiền mặt bao nhiêu, chuyển khoản bao nhiêu, lúc nào | owner: `shop-facts.md` §6.14, `YC-02` · `YC-10`. Không phải một hoá đơn: doanh thu của bữa ăn đã nằm ở hoá đơn ghi nợ; *đã trả xong* là **có dòng còn thiếu 0**; còn thiếu đọc từ chuỗi (§2) — không có cột trạng thái thứ hai |
| `prepayment` | **khoản trả trước** — cho đơn lẻ nào, tiền mặt bao nhiêu, chuyển khoản bao nhiêu, **lúc quán nhận tiền** | owner: `shop-facts.md` §6.3 · §6.26, `YC-23`. Mốc của nó đặt khoản này vào dòng *trả trước nhận trong ngày* của đối soát, **không** vào doanh thu (§3) |
| `prepayment_use` | **mỗi lần dùng một khoản trả trước** — vào hoá đơn của đơn, hoặc trả lại — như một **mắt chuỗi số dư** theo từng phương thức đã nhận | owner: `YC-23` vế *không vượt số đã nhận*, `03-bao-ve-invariant.md` §1 hàng `I-014` (tầng 1). Chuỗi là cách duy nhất biến một bất đẳng thức **qua nhiều dòng** thành ràng buộc thật mà không cần trigger (**ADR-050** điểm 1) — §2 hàng `YC-23` |
| `refund` | **vết hoàn tiền** — bao nhiêu · cho lượt bán nào · lúc nào · lý do · trả lại bằng gì; và với lần hoàn cho lần bán đã đóng, khoản ấy **đã thu bằng gì** | owner: `YC-01`, `shop-facts.md` §6.4, `architecture.md` §3.3. **Hai loại trong một bảng**, đọc từ cột nào có mặt: hoàn cho **hoá đơn** (trừ doanh thu ngày hoàn) · trả lại **khoản trả trước** chưa thành doanh thu (không trừ doanh thu ngày nào — **ADR-059** điểm 5, *suy ra*). Chung một bảng vì chung **vết** (`architecture.md` §6.4: *nó vẫn là một lần hoàn theo nghĩa vết*); khác dòng đối soát vì khác cột |
| `opening_float` | **tiền đầu két của một ngày bán** — đúng một cho mỗi ngày | owner: `I-021`, `shop-facts.md` §8.5. Bảng riêng để con số ấy **không bao giờ** nằm trong tập tiền đã thu |
| `opening_float_line` | một dòng **mệnh giá** của tiền đầu két và số tiền của mệnh giá ấy | owner: `shop-facts.md` §8.5 (trả lời `U-038`: *máy giữ bảng mệnh giá và hiện tổng*). Con số của ngày là **tổng các dòng** — cộng từ chi tiết, không có ô tổng thứ hai (**ADR-050** tầng 3) |

Hai bảng của lát bán hàng lõi nhận **cột tự tính** (không ghi tay được), không nhận cột ghi:
`table_session.id_if_closed` và `sales_order.id_if_standalone` · `sales_order.id_if_completed_standalone`
— chúng là đích và nguồn của khoá ngoại hai chiều ở §2 hàng `I-005` · `I-014`. File migration của
`P2-04` không bị sửa (`QC-05`).

---

## 2. Mệnh đề → cái giữ nó trong lược đồ → bằng chứng

Tầng ở cột thứ hai là tầng **pha 1 đã chốt** (`03-bao-ve-invariant.md` §1); lát này không đổi nó. Tên
ở cột thứ ba là tên ràng buộc trong migration (`QC-10`) — lời từ chối của database in đúng tên ấy.

| Mệnh đề | Tầng | Lược đồ giữ bằng | Bằng chứng |
|---|:--:|---|---|
| **`I-005`** vế *phiên đóng thu thiếu thì phải có khoản nợ đứng tên với đúng phần thiếu* | 1 | `bill_parts_equal_due_check` — tiền mặt + chuyển khoản + trả trước + **nợ** + **giảm giá** = tổng dòng trước giảm, trên **một** dòng. `bill_debtor_iff_debt_check` · `bill_debtor_name_not_blank_check` — có nợ **khi và chỉ khi** có tên người nợ, tên trắng là thiếu. `bill_amounts_not_negative_check` — không phần nào âm. Và **phiên đã đóng không thiếu hoá đơn được**: `table_session_bill_fkey` (phiên → hoá đơn) cùng `bill_table_session_fkey` (hoá đơn → phiên **đã đóng**), hai khoá ngoại hoãn tới `COMMIT` trên cột tự tính `id_if_closed` — đóng phiên mà không ghi hoá đơn, hay ghi hoá đơn cho phiên chưa đóng, thì giao dịch không `COMMIT` được | `db/tests/i005_debt_has_owner.sql` |
| **`I-005`** vế *khoản nợ không nằm trong tập tiền đã thu* | 1 | nợ là **cột riêng** (`debt_vnd`); tiền đã thu là `cash_vnd` + `transfer_vnd`. Không có đường ghi nào đặt một con số vào cả hai | cùng file |
| **`YC-11`** — ghi nợ là chỗ **duy nhất** phiên bàn hỏi danh tính | — | `bill_debtor_iff_debt_check` giữ cả chiều ngược: **không** nợ thì **không** được mang tên. Không bảng nào khác của lát bán hàng có cột tên cho phiên bàn | cùng file |
| **`I-002`** vế *một phiên một hoá đơn* · **`I-007`** vế *một đơn lẻ đúng một lần thu khi đóng* | 1 | `bill_one_per_session_key` · `bill_one_per_order_key`. Đây là khoá mà `02-luoc-do-ban-hang.md` §5 để lại cho lát này | `i015_split_payment.sql` · `yc02_debt_outlives_session.sql` |
| **`I-014`** vế *không khoản nào đứng ở hai nguồn* | 1 | `bill_one_unit_check` — một hoá đơn gắn **đúng một** đơn vị tính tiền. `bill_sales_order_fkey` trỏ tới `sales_order.id_if_standalone`: chỉ **đơn lẻ** có hoá đơn riêng — lượt gọi của phiên bàn tính vào hoá đơn của phiên, không có đường thứ hai. `sales_order_bill_fkey` (hoãn): đơn lẻ **Hoàn thành** mà không có hoá đơn ⇒ doanh thu của nó không đứng ở nguồn nào ⇒ không `COMMIT` được | `i014_one_unit_and_prepayment.sql` · `i015_split_payment.sql` |
| **`I-014`** vế *một lần trả nợ không là một lần bán mới* · **`YC-10`** | 1 · 3 | lần thu nợ là `debt_collection`, **không** phải `bill`; ghi nó thành hoá đơn thứ hai của cùng phiên bị `bill_one_per_session_key` từ chối. Hai mốc của khoản nợ đọc riêng: mốc **ghi** là `bill.booked_at`, mốc **thu** là `debt_collection.booked_at` | `yc02_debt_outlives_session.sql` — doanh thu thứ Hai `200000`, thứ Năm `0`, hai ngày cộng lại `200000` |
| **`I-015`** vế *tổng khớp* và *mỗi phần đúng một phương thức, ghi riêng* | 1 | `bill_parts_equal_due_check` chặn thu **vượt** (và thu thiếu mà không nợ); mỗi phương thức một cột nên một phần không mang phương thức nào, hay mang phương thức thứ ba, không có chỗ ghi (§0) | `i015_split_payment.sql` |
| **`I-015`** vế *các phần cùng sống hoặc cùng chết* · **`YC-19`** *mọi phần chung một mốc* | 2 | theo cấu tạo: mọi phần nằm trên **một** dòng, **một** `booked_at`. Không có lệnh ghi nào mang một phần mà thiếu phần kia; bỏ một phần của lần thu đã ghi làm tổng lệch ⇒ bị từ chối | cùng file |
| **`YC-02`** · **`YC-09`** — khoản nợ đứng được sau khi phiên đóng, qua nhiều ngày; khách trả dần | — | **Ai nợ** `bill.debtor_name` · **tổng nợ** `bill.debt_vnd` · **một phiên** `bill.table_session_id` + `bill_one_per_session_key` · **lúc ghi** `bill.booked_at`. Mỗi lần trả là một dòng `debt_collection`, giữ bản soi tổng nợ (`debt_collection_bill_fkey`), tiền mặt, chuyển khoản, ngày giờ trả `booked_at`, ngày bán và người bấm. Hai cột `remaining_before_vnd` · `remaining_vnd` giữ còn thiếu trước · sau; chuỗi và cách đọc đã trả xong ở đoạn dưới (**ADR-075**, 2026-10-01, `T-126`) | `yc02_debt_outlives_session.sql` · `yc02_debt_paid_in_parts.sql` |
| **`YC-01`** · **`I-012`** vết hoàn tiền | 1 (hình dạng vết) | bốn trong năm thứ là `NOT NULL` hoặc điều kiện kiểm: **bao nhiêu** `refund_amount_positive_check` · **lượt bán nào** `refund_one_target_check` · **lúc** `booked_at` · **lý do** `NOT NULL` + `refund_reason_not_blank_check` — cộng **trả lại bằng gì** (`method_code`, `refund_method_code_check`). **Ai bấm: chỗ trống có tên** (§5). Vết sống độc lập với bản ghi nó nói về: vai `shop_app` không xoá được (`QD-50`), và lần bán mà vết trỏ tới cũng không xoá được (`QD-51`) | `yc01_refund_trace.sql` |
| **`I-021`** vế *mỗi ngày bán đúng MỘT con số tiền đầu két, và nó không phải doanh thu* | 1 | `opening_float_one_per_day_key`; bảng riêng, không cột nào của nó nằm trong một lần thu. `opening_float_line_one_per_denomination_key` · `opening_float_line_amount_check` (một dòng là một xấp cùng mệnh giá) | `i021_opening_float_and_cash_formula.sql` |
| **`I-021`** — hai vế của phép trừ két **dựng lại được từ chi tiết** | 5 — câu `I-021/1` (2026-10-05, `T-133`): vế trái là số đếm cuối ngày của §7 | mỗi hạng tử cộng từ các cột của từng lần tiền đổi tay — §3 bảng *Hạng tử đọc ở đâu*. Hoàn **chéo** đọc được vì lần hoàn cho hoá đơn mang cả phương thức trả lại lẫn phương thức đã thu (`refund_source_iff_bill_check`) | cùng file — kịch bản trả trước B · E, trả nợ, hoàn chéo của `I-021`: lệch `0` cả ba ngày; bỏ một hạng tử ⇒ lệch đúng bằng nó |
| **`YC-23`** vế *không vượt số đã nhận* · **`I-014`** hàng pha 1 cùng vế | 1 | **chuỗi số dư** `prepayment_use`: mắt 1 bắt đầu đúng bằng số đã nhận (`prepayment_use_first_fkey`), mắt *n* bắt đầu đúng bằng số dư sau mắt *n−1* (`prepayment_use_previous_fkey` trên `prepayment_use_chain_key`), số dư không âm (`prepayment_use_balance_check`), không hai mắt cùng số (`prepayment_use_no_key`). Mỗi mắt thuộc **đúng một** hoá đơn hoặc **đúng một** lần trả lại (`prepayment_use_one_target_check`), khớp **đúng số** và **đúng đơn** (`prepayment_use_bill_fkey` · `prepayment_use_refund_fkey`); hoá đơn ghi trả trước, hay lần trả lại trả trước, mà không có mắt nào ⇒ không `COMMIT` được (`bill_prepayment_use_fkey` · `refund_prepayment_use_fkey`, hoãn) | `i014_one_unit_and_prepayment.sql` |
| **`YC-23`** vế *không vào doanh thu ngày nhận tiền* · vế *trả lại không trừ doanh thu* (**suy ra**, ADR-059 điểm 5) | 3 | doanh thu = hoá đơn đóng trong ngày − hoàn **cho hoá đơn** trong ngày. Khoản trả trước chỉ vào doanh thu **qua** cột trả trước của hoá đơn của chính đơn nó (`prepayment_use_bill_fkey`); lần trả lại là `refund` **không** có hoá đơn, nên không phép cộng doanh thu nào chạm nó. Luồng ăn tại bàn không trả trước được: `prepayment_sales_order_fkey` · `bill_prepaid_only_standalone_check` | `i021_opening_float_and_cash_formula.sql` — doanh thu thứ Hai `860000` (không có 50.000 của B), thứ Ba `850000` (có B, không bị trừ 40.000 của E) |

**Chuỗi trả nợ dần** (2026-10-01, `T-126`, thiết kế Claude Code — **ADR-075**, theo lời
chủ quán đóng `U-063` ở `shop-facts.md` §6.14). Lần đầu để `remaining_before_vnd` trống,
đọc là số nợ của hoá đơn; `debt_collection_first_payment_key` giữ duy nhất một lần đầu cho
mỗi hoá đơn. Lần sau nối `(bill_id, remaining_before_vnd)` vào `(bill_id, remaining_vnd)`
của lần có thật bằng `debt_collection_follows_fkey` trên `debt_collection_after_key`;
`debt_collection_before_key` không cho hai lần nối cùng một chỗ. `debt_collection_amounts_check`
buộc tiền trả > 0, còn thiếu sau ≥ 0 và bằng còn thiếu trước − tiền mặt − chuyển khoản;
còn thiếu trước không vượt tổng nợ. Chuỗi giảm nghiêm ngặt nên không vòng và tổng trả không vượt nợ.
Còn thiếu sau mặc định 0: dòng cũ là một lần trả đủ; trả thiếu mà quên khai còn thiếu bị từ chối.
**Đã trả xong** đọc từ việc có dòng còn thiếu 0; **còn nợ bao nhiêu** là số còn thiếu nhỏ nhất
trong chuỗi, hoặc tổng nợ khi chưa có lần trả nào. Không có cột trạng thái.

**Vì sao khoá ngoại hai chiều, và cái gì đã bị loại** (phiên chọn 2026-09-28). `I-005` là câu về
**trạng thái cuối**: *phiên đã đóng* mà *không có hoá đơn* là tổng đã thu 0 < số phải trả, không nợ
nào — tức là đúng trạng thái sai. Muốn database từ chối nó thì phiên phải **trỏ** được tới hoá đơn
của nó khi (và chỉ khi) đã đóng: cột tự tính `id_if_closed` là `id` lúc phiên đóng, trống lúc chưa
đóng, và khoá ngoại hoãn từ nó sang `bill.table_session_id` bắt hoá đơn phải có mặt lúc `COMMIT`.
Chiều ngược — `bill.table_session_id` trỏ vào chính `id_if_closed` — bắt hoá đơn chỉ đứng tên phiên
**đã đóng**. Đơn lẻ dùng cùng hình, với một khác biệt: `Hoàn thành → Huỷ` là đường hợp lệ
(`shop-facts.md` §6.19), nên chiều *có hoá đơn ⇒ đã hoàn thành* **không** dựng được (đơn huỷ sau khi
xong giữ hoá đơn của nó; tiền đi đường hoàn) — chiều ấy là tầng 3 (§3). Bị loại:
- *một cột `bill_id` ghi tay trên phiên và trên đơn* — đường ghi thứ hai tới *phiên đã đóng chưa*,
  đúng thứ `02-luoc-do-ban-hang.md` §3 hàng `I-016` tránh;
- *trigger kiểm tổng lúc đóng* — code, không phải một trong ba hình của tầng 1 (**ADR-050** điểm 1);
- *để chiều "đã đóng ⇒ có hoá đơn" cho pha 3* — là hạ `I-005` từ tầng 1 xuống tầng 3 trong im lặng
  (**ADR-050** luật 1).

**Vì sao chuỗi số dư cho khoản trả trước, và cái gì đã bị loại** (phiên chọn 2026-09-28). Vế tầng 1
là một bất đẳng thức **qua nhiều dòng** — đã dùng + đã trả lại ≤ đã nhận — mà một điều kiện kiểm chỉ
đọc một dòng. Chuỗi biến nó thành **ba** điều trên từng dòng: mắt đầu bằng số đã nhận, mắt sau bằng
số dư của mắt trước, số dư không âm. Số dư đi **theo từng phương thức đã nhận**, vì `I-021` cần *phần
**tiền mặt** của trả trước đã thành doanh thu*. Cùng khuôn *mắt trước* với
`order_line_component_previous_position_fkey` của [`03-luoc-do-menu-gia.md`](03-luoc-do-menu-gia.md).
Bị loại:
- *một dòng "quyết toán" duy nhất cho mỗi khoản trả trước* — trả lại (đơn bớt món, trước khi đóng) và
  thành doanh thu (lúc đóng) xảy ra ở **hai lúc**, có khi **hai ngày**; một dòng không mang được hai
  mốc;
- *chỉ cho trả lại nhiều nhất một lần* — một giới hạn owner không nói, dựng ra chỉ để dễ ràng buộc.

---

## 3. Cái không phải tầng 1 — lược đồ nợ gì, pha 3 nợ gì

- **Số phải trả của hoá đơn bằng tổng các dòng đơn (`I-002` tầng 3).** `bill.due_vnd` là con số của
  **lần đóng**, ghi **một lần** bởi đường đóng duy nhất; một điều kiện kiểm không đọc được các dòng
  đơn. Nó là **ô duy nhất** mang tổng hoá đơn — lát bán hàng lõi không có cột tổng nào
  (`02-luoc-do-ban-hang.md` §2 hàng `I-002`) — và tập đối chiếu *phiên đã đóng mà tổng hoá đơn khác
  tổng mọi lượt gọi* của `I-002` so đúng ô này với chi tiết. **Pha 3 nợ:** tính nó từ dòng đơn trong
  cùng giao dịch đóng. **Câu đối chiếu ấy:** `I-002/2` (`P2-11`, 2026-09-30).
- **Hoá đơn của đơn lẻ chỉ sinh khi đơn Hoàn thành (tầng 3).** Lược đồ buộc chiều *Hoàn thành ⇒ có
  hoá đơn*; chiều ngược không dựng được (§2, đoạn khoá ngoại hai chiều). *"Đơn lẻ đóng"* đọc là **Hoàn
  thành** — `05-vong-doi.md` §5.2: người đi giao bấm *đã giao* **và** *đã thu tiền* cùng lúc; khách tới
  lấy nhận hàng ở quầy. *Cách đọc của phiên, 2026-09-28.*
- **Khoản trả trước chỉ vào doanh thu qua hoá đơn của chính đơn nó (`I-014` hàng pha 1, tầng 3).**
  Phép cộng doanh thu đọc `bill` và `refund` có `bill_id`; nó không đọc `prepayment`, `debt_collection`
  hay `refund` có `prepayment_id`. **`P2-11` (2026-09-30):** phép cộng ấy là vế phải của câu `I-005/3`;
  hai trong ba tập *trả trước* của hàng `I-014` là `I-014/7` · `I-014/8`, tập thứ ba đọc con số báo cáo
  và chưa có câu ([`09-doi-chieu-bat-bien.md`](09-doi-chieu-bat-bien.md) §2).
- **Số tiền hoàn không bị chặn trên (không tầng).** Quán **cố ý** không có luật cứng về hoàn tiền
  (`shop-facts.md` §6.4); lược đồ chỉ giữ *có đủ vết*, không giữ *hoàn bao nhiêu là quá*.

**Hạng tử đọc ở đâu** — mỗi dòng của công thức đối soát (`architecture.md` §6.4) và mỗi hạng tử của
`I-021` được cộng từ những cột nào, lọc theo `sale_date` của dòng ấy (`QD-31`). Đây là bảng
ánh xạ để `P2-11` viết câu; bằng chứng nó đọc đúng là kịch bản của `i021_…`.

| Hạng tử | Cộng cột nào | Điều kiện |
|---|---|---|
| doanh thu trong ngày | `bill.due_vnd − bill.discount_vnd` − `refund.amount_vnd` | refund: có `bill_id` |
| doanh thu **tiền mặt** (`I-021`) | `bill.cash_vnd` + `bill.prepaid_cash_vnd` − `refund.amount_vnd` | refund: có `bill_id`, `source_method_code` là tiền mặt |
| nợ ghi trong ngày | `bill.debt_vnd` | — |
| nợ cũ thu được hôm nay (tiền mặt, cho `I-021`) | `debt_collection.cash_vnd` (+ `transfer_vnd` cho tiền thực nhận tổng); vế công thức `I-005/3` cộng `coalesce(remaining_before_vnd, debt_vnd) - remaining_vnd` | mỗi lần trả; hai vế đọc hai nhóm cột khác nhau (**ADR-075**) |
| trả trước nhận trong ngày | `prepayment.cash_vnd` · `prepayment.transfer_vnd` | — |
| trả trước thành doanh thu | `bill.prepaid_cash_vnd` · `bill.prepaid_transfer_vnd` | — |
| trả lại trả trước trong ngày | `refund.amount_vnd` | có `prepayment_id`; tách theo `method_code` |
| hoàn tiền trong ngày · hoàn **chéo** | `refund.amount_vnd` | có `bill_id`; chéo khi `method_code` ≠ `source_method_code` |
| tiền đầu két | tổng `opening_float_line.amount_vnd` | của `opening_float` ngày ấy |

**Phần chuyển khoản so theo lúc tiền tới** (**ADR-059** điểm 4): cả ba bảng mang tiền chuyển
khoản vào (`bill`, `debt_collection`, `prepayment`) có `booked_at` là lúc quán **nhận** tiền, và cột
trả trước **thành doanh thu** của `bill` không phải tiền tới — nên *tiền chuyển khoản tới trong ngày*
là `bill.transfer_vnd` + `debt_collection.transfer_vnd` + `prepayment.transfer_vnd`, không cộng
`bill.prepaid_transfer_vnd`.

---

## 4. Mã trong lát này (`QD-02` không áp)

Lát này **không** có cột `status`, nên không có dòng ánh xạ `QD-40`. *Đã trả xong* của một khoản
nợ đọc từ việc có dòng `debt_collection` với `remaining_vnd = 0`; số còn thiếu đọc từ chuỗi (§2).

**Mã phương thức** (`refund.method_code`, `refund.source_method_code`) — hai phương thức của
`shop-facts.md` §1. Owner không đặt chữ máy đọc cho chúng, nên mã là **phiên chọn 2026-09-28**. Cột
tên đứng trước để dòng không trông như một dòng tên bảng ở §1.

| Tên ở owner | Mã |
|---|---|
| Tiền mặt (§1) | `cash` |
| Chuyển khoản VietQR tĩnh (§1) | `transfer` |

---

## 5. Chỗ trống có tên — cái lát này cố ý chưa giữ

| Chỗ trống | Lược đồ hôm nay đứng thế nào | Ai gỡ |
|---|---|---|
| ~~**Ai bấm** — vế thứ năm của `YC-01`, người trực quầy lúc ghi nợ và thu nợ, người nhận trả trước, người khai tiền đầu két~~ — **gỡ 2026-09-28 (`P2-08`)** | `person_id` bắt buộc trên `bill` · `debt_collection` · `prepayment` · `refund` · `opening_float`, mặc định người thao tác của giao dịch; *người đang trực lúc ấy* đọc từ `counter_duty` — [`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md) §1 · §2 | `P2-08` — xong |
| ~~**Trả một phần khoản nợ**~~ — **gỡ 2026-10-01 (`T-126`)** | mỗi lần trả một dòng, còn thiếu trước · sau nối thành chuỗi do database giữ (§2, **ADR-075**); POS giữ tổng nợ, ngày giờ từng lần trả và số còn thiếu theo lời chủ quán đóng `U-063` (`shop-facts.md` §6.14) | `T-126` — migration mới `20261001120000_tra_no_dan` |
| **Giảm giá cả đơn** (`shop-facts.md` §8.9) | Bước 23 thêm `discount_vnd` và `discount_customer_name`; `due_vnd` giữ tổng dòng trước giảm, doanh thu trừ giảm. Chỉ chủ quán nhập kèm tên khách, không trần ngoài tổng đơn, không lý do. | ADR-098, `db/tests/i015_bill_discount.sql`; [cửa đường tiền](../3-be/06-duong-tien.md) |
| ~~**Số tiền mặt đếm được cuối ngày**, và dấu *ngày đã đối soát xong*~~ — **gỡ 2026-10-05 (`T-133`)** | `cash_count` · `cash_count_line` · `reconciled_day` — §7 (**ADR-079**, đóng **F-048**). Còn lại: dấu không mang con số doanh thu đã đối soát nên tập 6 của `I-014` chưa có câu (cửa đóng ngày `P3-09`); chỉ chủ quán ký ngày; ngày lệch bắt giải thích và cất số lệch (T-140, ADR-089 Sửa đổi). [Cửa đường tiền](../3-be/06-duong-tien.md) vẫn từ chối ghi tiền vào ngày đã ký với `sale_day_reconciled`. | `T-133` — migration mới `20261001150000_dem_ket_doi_soat` |
| **Con số tiền đầu két mặc định** (*cố định, sửa được* — `shop-facts.md` §8.5) | lát chỉ cất con số **của từng ngày**; con số mặc định là cấu hình của mảng tài chính | lane admin (`work/backlog_done/backlog_AD.md` ADM-01); dữ liệu mồi `P2-10` |
| **Một đơn nhiều khoản trả trước** | `prepayment_one_per_order_key` — một đơn, nhiều nhất một khoản. Owner chỉ tả **một** lần trả trước lúc đặt (`shop-facts.md` §6.3) | phiên chọn 2026-09-28 — gỡ bằng migration mới nếu quán cần |
| **Vết của một lần sửa** một dòng tiền đã ghi (bản trước, bản sau — `YC-13`), vế *mốc không dời* của `QD-33` | **từ `P2-08`**: vết cập nhật chụp bản trước và bản sau khi giao dịch khai lý do; câu *mốc tính tiền bị dời* đọc từ vết ([`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md) §2). Chế độ mềm — một lần sửa không khai lý do không có vết | **F-046** |
| ~~**Nhập bù từ sổ giấy** (`YC-08`)~~ — **gỡ 2026-09-28 (`P2-08`)** | sổ giấy `paper_ledger` khai số lượt; hoá đơn nhập bù trỏ về lượt thứ mấy của sổ, ngày bán bằng ngày của sổ; *còn N lượt* là một phép trừ; người nhập bù là `bill.person_id` — [`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md) §2 hàng `YC-08` | `P2-08` — xong |

**Tham số của `01-quy-uoc-du-lieu.md` §0:** lát này **không** thêm bảng nào vào `:bang_ky_thuat` (mọi
bảng mang dữ liệu tiền, không bảng nào được xoá) và không bảng nào vào `:bang_khong_quan_he_so_hoc` —
mỗi bảng có từ hai cột tiền trở lên đều có một điều kiện kiểm hay một cột tự tính nối chúng (`QD-22`).

---

## 6. Bước sau đọc gì ở đây

| Bước | Lấy gì |
|---|---|
| `P2-07` | không gì — lát sản xuất không chạm tiền |
| `P2-08` | **xong 2026-09-28** — §5 ba hàng *ai bấm* · *vết của một lần sửa* · *nhập bù*; [`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md) |
| `P2-09` | file migration của lát này là file thứ sáu của dãy; phép so tên bảng `.md` ↔ migration đọc §1 |
| `P2-10` | con số tiền đầu két mặc định (§5) nếu dữ liệu mồi cần một ngày mẫu |
| `P2-11` | §2 cột *Bằng chứng* · §3 bảng *Hạng tử đọc ở đâu* (từ `T-133`: hàm `ket_ngay` của `db/reconcile/prelude.sql` cộng chúng) — mỗi mệnh đề cần câu đối chiếu của mình (**ADR-050** luật 2); các câu ở cuối file test là điểm bắt đầu |
| `P2-13` | chấm lại `YC-01` · `YC-02` · `YC-09` · `YC-10` · `YC-11` · `YC-19` · `YC-23` bằng §2 |
| pha 3 | §3 — đường đóng tính `due_vnd` từ dòng đơn; phép cộng doanh thu; quyền ai được hoàn · ghi nợ |

---

## 7. Số tiền mặt đếm cuối ngày và dấu ngày đã đối soát xong (`T-133`, 2026-10-05)

Thêm bởi task `T-133` (Claude Code), theo hướng (a) chủ repo chọn cho **F-048** ngày 2026-10-01. Bản
thắng về tên · kiểu · ràng buộc: migration
[`db/migrations/20261001150000_dem_ket_doi_soat.up.sql`](../../../db/migrations/20261001150000_dem_ket_doi_soat.up.sql)
(bước 15 của [`07-thu-tu-migration.md`](07-thu-tu-migration.md)). Thiết kế: **ADR-079**.

| Bảng | Giữ gì | Vì sao · nguồn |
|---|---|---|
| `cash_count` | **lần đếm két cuối ngày** của một ngày bán — người đếm, lúc ghi; đúng một cho mỗi ngày | owner: `I-021` vế trái, `shop-facts.md` §6.10 · §6.23 (*tối đếm tiền*) · §6.27 (POS hoặc chủ quán) |
| `cash_count_line` | một dòng **mệnh giá** của số đếm và số tiền của mệnh giá ấy | owner: `shop-facts.md` §8.5, lời đóng `U-038` — bảng mệnh giá là cách đếm và kiểm cuối ngày, phép trừ dùng **tổng**. Cùng hình `opening_float_line`; con số của ngày là tổng các dòng |
| `reconciled_day` | **dấu ngày đã đối soát xong** — người bấm, lúc bấm; chuỗi dấu, mỗi ngày nhiều nhất một dấu đang đứng (ADR-096) | owner: **ADR-037** (ngày còn lượt giấy chưa nhập là ngày *chưa* xong), `I-021` điều kiện biên thứ nhất (ngày không có tiền đầu két *chưa* xong), `I-014` tập 5 |
| `reconciled_day_reopening` | lần mở lại một dấu, người, lúc và lý do; không sửa, không xoá | ADR-096, T-146; U-074 · U-078 |

Bổ sung 2026-10-05, task `T-134` (Codex thi công theo thiết kế Claude chốt trong
`docs/decisions.md` **ADR-080**): ngày đã ký thì số đếm và tiền đầu két **đứng yên với mọi vai**,
kể cả chủ lược đồ. Xét cả ngày trước và sau khi dời dòng, cùng đường `TRUNCATE` riêng; vá chỗ hở
**F-056** trong `work/findings.md`. Dấu cũng không đứng trên số đếm hay tiền đầu két chỉ có dòng
đầu mà không có dòng mệnh giá (**F-057**); có dòng mệnh giá mang số 0 vẫn là có số. Bản thắng:
[`db/migrations/20261005120000_khoa_so_dem_ngay_da_ky.up.sql`](../../../db/migrations/20261005120000_khoa_so_dem_ngay_da_ky.up.sql)
(bước 16). Bước 22 bổ sung đường mở lại số đếm theo ADR-096 bên dưới.

| Mệnh đề · vế | Tầng | Lược đồ giữ bằng | Bằng chứng |
|---|:--:|---|---|
| **`I-021`** — mỗi ngày bán đúng một số đếm, dựng từ dòng mệnh giá | 1 | `cash_count_one_per_day_key`; `cash_count_line_one_per_denomination_key` · `cash_count_line_amount_check` | `db/tests/i021_cash_count_and_reconciled_day.sql` |
| **`I-012`** — số đếm và dấu đối soát mang người bấm | 1 | `person_id` `NOT NULL` trên `cash_count` · `reconciled_day`, mặc định người thao tác (§0 của [`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md)); đếm lại một xấp có vết khi khai lý do (`I-018`) | cùng file |
| **`I-021`** · **ADR-037** — ngày thiếu số đếm hay thiếu tiền đầu két không *đối soát xong* được | 1 | `reconciled_day_cash_count_fkey` · `reconciled_day_opening_float_fkey` trên `sale_date`; `reconciled_day_one_per_day_key`. Vai ghi không sửa, không xoá dấu (`QD-50`) | cùng file |
| **`I-021`** · **`I-014`** — số đếm khi dấu đang đứng và tiền đầu két khi từng ký không đổi, mọi vai | 1 | `cash_day_reconciled_guard()` trên bốn bảng: chặn thêm, sửa, xoá theo cả ngày trước và sau; chặn `TRUNCATE` khi có ngày đã ký. Lời từ chối mang tên theo bảng — `…_reconciled_day_locked_check` · `…_reconciled_day_truncate_check` (bước 18, 2026-10-06, **F-058**) | `db/tests/i021_reconciled_day_frozen.sql` |
| **`I-021`** — dấu không đứng trên số đếm hay tiền đầu két không có dòng mệnh giá | 1 | `reconciled_day_nonempty_guard()` khi thêm dấu hay sửa ngày, lời từ chối mang tên `reconciled_day_cash_count_has_lines_check` · `reconciled_day_opening_float_has_lines_check` (bước 18, **F-058**); thiếu chính dòng đầu vẫn do hai khoá ngoại từ chối | `db/tests/i021_reconciled_day_frozen.sql` · `db/tests/i021_cash_count_and_reconciled_day.sql` |
| **`I-014`** tập 5 — ngày đã đối soát xong mà còn lượt giấy chưa nhập | 5 | *còn N* là phép trừ qua nhiều dòng (§2 hàng `YC-08` của [`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md)) — câu `I-014/5` | `db/reconcile/proof/i014_5.sql` |
| **`I-021`** tập 1 — két − tiền đầu két = vế phải, ngưỡng 0đ | 5 · 4 | câu `I-021/1` qua hàm `ket_ngay` (`db/reconcile/prelude.sql`); con số đếm có phải số thật không là tầng 4 | `db/reconcile/proof/i021_1.sql` |
| **`I-012`** tập 2 — chỗ lệch chỉ ra đúng một thao tác | 5 | câu `I-012/2`, đọc hẹp — [`09-doi-chieu-bat-bien.md`](09-doi-chieu-bat-bien.md) §3 | `db/reconcile/proof/i012_2.sql` |

**T-140, 2026-10-09 (ADR-089 Sửa đổi):** bill thêm debt_note text COLLATE "vi-x-icu",
nullable. bill_standalone_debt_note_check bắt nợ đơn lẻ có ghi chú không trắng;
bill_debt_note_only_with_debt_check cấm ghi chú khi không nợ. Nợ tại bàn không đòi ghi chú.
reconciled_day thêm gap_vnd bigint NOT NULL DEFAULT 0 và gap_explanation text COLLATE "vi-x-icu";
reconciled_day_gap_explained_check bắt số lệch khác 0 có giải thích không trắng. Cửa cắt khoảng
trắng hai đầu, lưu số lệch của cùng phép tính đường đọc; chỉ chủ quán ký.
Migration mới bước 19; test từ chối ở db/tests/i005_standalone_debt_note.sql và
db/tests/i021_reconciled_gap_explained.sql.

Dấu không mang con số doanh thu (I-014 tập 6); chưa cất tin nhắn báo có (I-015 tập 5).
Tạm ứng và thưởng trừ theo paid_date dù ghi hôm khác, không thêm cột ngày két.

**Tham số của `01-quy-uoc-du-lieu.md` §0:** không bảng nào vào `:bang_ky_thuat` hay
`:bang_khong_quan_he_so_hoc` — hai cột tiền của `cash_count_line` có điều kiện kiểm nối chúng (`QD-22`).
### Mở lại số đếm đã ký (T-146, 2026-10-12, ADR-096)

`reconciled_day_reopening` giữ người, lúc và lý do không trắng của lần mở lại một dấu;
mỗi dấu mở lại nhiều nhất một lần. Vai shop_app chỉ thêm và đọc, không sửa, không xoá.
Bảng có trigger vết theo QD-52. `reconciled_day.previous_reconciled_day_id` nối vào dòng
mở lại cùng ngày; khoá duy nhất giữ chuỗi không rẽ nhánh, khoá từng phần giữ một dấu gốc.
Một dấu đang đứng là dấu chưa có dòng mở lại; mỗi ngày nhiều nhất một dấu đang đứng.

Bước 22 thay vế khoá của ADR-080: số đếm và xấp chỉ khoá khi có dấu đang đứng; tiền đầu két
vẫn khoá khi ngày từng có dấu. TRUNCATE vẫn bị chặn khi có bất kỳ dấu nào, mọi vai như cũ.
Dấu cũ giữ nguyên; sửa xấp mang lý do và người trong vết. Bước 22 mở rộng hàm vết
thêm dòng con cho cash_count_line của ngày từng ký: ảnh phiếu cha trước/sau chứa danh sách
xấp; ngày chưa từng ký giữ hành vi đếm ban đầu. Test tầng database:
`db/tests/i021_reopened_day.sql`. Phép đối chiếu `db/reconcile/i014.sql` tập 5 chỉ xét dấu
đang đứng, tránh đọc lịch sử mở lại như ngày đã xong hoặc đếm trùng khi ký lại.

**T-343, 2026-11-23 (ADR-080 Sửa đổi 2026-11-23):** bước 51 cho
`cash_day_reconciled_guard()` lấy khoá ngày chung và `reconciled_day_nonempty_guard()` lấy khoá ngày
riêng trong namespace `309`, cùng công thức và thứ tự ngày tăng dần với khoá backend
`be/internal/ngayban`. Hai trigger lấy khoá trước khi đọc dấu ký hoặc dòng mệnh giá, nên lần ghi
số đếm và lần ký cùng ngày chạy nối tiếp dưới READ COMMITTED.

## Đóng ngày không đếm két — bước 78 (TKY-18, ADR-187 điểm 3, 2026-12-28)

`uncounted_day` giữ ngày bán chủ quán đóng mà không đếm: ngày, lý do không trắng (tối đa 500 chữ), người, lúc. Tách khỏi `reconciled_day` vì dấu đối soát mang số lệch và đòi
số đếm bằng khoá ngoại; để chung thì phải bịa một con số lệch, và một ngày không ai biết sẽ đọc ra là khớp.

| Bảng | Ý định |
|---|---|
| `uncounted_day` | Một dòng mỗi ngày đóng không đếm; chỉ thêm, không sửa, không xoá |

| Mệnh đề | Tầng | Cái giữ |
|---|:--:|---|
| Mỗi ngày đóng nhiều nhất một lần, có người và lý do | 1 | `uncounted_day_one_per_day_key`; `person_id`, `reason` `NOT NULL`; `uncounted_day_reason_check` |
| Chỉ ngày đã qua | 1 | `uncounted_day_past_check`, so với `created_at` theo giờ quán |
| Không vừa có số đếm vừa đóng không đếm | 1 | `uncounted_day_guard()` một chiều, `cash_day_reconciled_guard()` chiều kia, cùng khoá ngày 309 |
| Còn lượt giấy thì chưa đóng | 3 | cửa `ket/dong_khong_dem`; câu `I-014/5` đọc cả bảng này |

Bằng chứng: `db/tests/tky18_uncounted_day.sql`, câu `I-021/8`.

## Giảm giá cả đơn — bước 23 (T-175, ADR-098)

`bill_discount_not_negative_check` giữ giảm không âm; `bill_discount_customer_name_check` bắt tên khách không trắng khi giảm dương và chỉ nhận NULL khi không giảm. `bill_parts_equal_due_check` cộng phần giảm vào tổng các phần thanh toán. Giảm bằng tổng dòng cho phép trả 0đ; hoá đơn cũ nhận giảm 0. Không có cửa sửa giảm sau khi ghi; sai đi cửa hoàn. Test ràng buộc: `db/tests/i015_bill_discount.sql`.

## Ngày bán khớp mốc tính tiền — bước 48 (T-342, ADR-146)

Bổ sung 2026-11-20, Codex thi công theo thiết kế Claude Code (**ADR-146**): bốn ràng buộc
`bill_sale_date_of_booked_at_check` · `debt_collection_sale_date_of_booked_at_check` ·
`prepayment_sale_date_of_booked_at_check` · `refund_sale_date_of_booked_at_check` giữ **QD-31**
ngay lúc ghi. Một kết nối sai múi giờ hoặc lệnh nhập tay truyền ngày bán lệch mốc tính tiền
bị từ chối trước khi khoản tiền được cất sang ngày khác. Múi giờ lấy từ `master_plan/shop-facts.md` §1;
đổi múi giờ quán cần migration mới gỡ và dựng lại bốn ràng buộc. Bản thắng về điều kiện:
[`db/migrations/20261120110000_ngay_ban_khop_moc.up.sql`](../../../db/migrations/20261120110000_ngay_ban_khop_moc.up.sql).

Các đường ghi vẫn truyền ngày bán; ràng buộc không tự sửa dữ liệu. Nhập bù sổ giấy giữ mốc buổi bán
trên giấy nên vẫn ghi được khi hai cột khớp ngày. Câu `QD-31/b` của bộ đối chiếu giữ làm lớp thứ hai;
`db/reconcile/proof/qd31_b.sql` gỡ ràng buộc của `bill` trước khi cài lỗi. Test ràng buộc:
`db/tests/qd31_sale_date_matches_booked_at.sql`.
