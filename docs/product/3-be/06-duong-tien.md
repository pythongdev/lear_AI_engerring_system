<a id="top"></a>
# Đường tiền — mỗi lần tiền đổi tay qua một cửa có người

Pha 3 · bước `P3-09` · viết 2026-10-09 (Claude thiết kế, Codex thi công; chờ Claude duyệt).
Thiết kế và các suy luận: [ADR-089](../../decisions.md).

**File này sở hữu:** cách backend ghi đường tiền, nối chuỗi trả trước và thu nợ, lấy ngày bán,
đếm két và ký ngày; phần xét tên từ chối của lát.

**File này KHÔNG sở hữu:** luật tiền ở `master_plan/shop-facts.md` §6; công thức đối soát ở
[architecture.md](../1-system-design/architecture.md) §6.4; lược đồ và tên ràng buộc ở migration;
hình yêu cầu, trả về và mã ở [openapi.yaml](openapi.yaml); lớp quyền ở
[02-vai-va-quyen.md](02-vai-va-quyen.md). Cách đọc các hạng tử:
[04-luoc-do-duong-tien.md](../2-db/04-luoc-do-duong-tien.md) §3, §7.

## 1. Cách đọc lát và bảng cửa

Mỗi dòng tiền mới có người đã qua `authz.Run`. Ba cửa không lối vào nhận `pgx.Tx` của cửa gọi;
`authz.Run` từ chối lớp `theo_cua_goi`. Chúng không mở giao dịch riêng. Phụ thuộc một chiều
`hoadon → tratruoc`; một ô thêm chỉ có một câu ghi.

| Cửa | Ô ghi sở hữu hoặc cửa gọi tiếp | Lớp |
|---|---|---|
| `hoadon/dong` | gọi ghi hoá đơn, chuyển phiên Đã đóng | `quay_hoac_chu_quan` (T-525, 2026-12-22) |
| `hoadon/trao_tai_quay` | gọi ghi hoá đơn, chuyển đơn Hoàn thành | `quay` |
| `hoadon/giao_xong` | gọi ghi hoá đơn, chuyển đơn Hoàn thành | `nguoi_quan` |
| `hoadon/hoan` | gọi ghi hoàn cho hoá đơn | `quay` |
| `hoadon/thu_no` | thêm debt_collection | `quay` |
| `tratruoc/nhan` | thêm prepayment | `quay` |
| `hoadon/tra_lai` | gọi ghi hoàn và dùng trả trước | `quay` |
| `ket/khai_dau_ket` | thêm opening_float và opening_float_line | `quay_hoac_chu_quan` |
| `ket/dem` | thêm cash_count; gọi ghi_dong_dem | `quay_hoac_chu_quan` |
| `ket/sua_dem` | mở lại dấu, sửa amount_vnd của xấp; gọi ghi_dong_dem cho xấp mới | `chu_quan` |
| `ket/ghi_dong_dem` | thêm cash_count_line trong giao dịch cửa gọi | `theo_cua_goi` |
| `ket/doi_soat_xong` | thêm reconciled_day | `chu_quan` |
| `ket/dong_khong_dem` | thêm uncounted_day | `chu_quan` |
| `hoadon/ghi` | thêm bill; gọi dùng trả trước nếu có phần trả trước | `theo_cua_goi` |
| `hoadon/ghi_hoan` | thêm refund | `theo_cua_goi` |
| `tratruoc/dung` | thêm prepayment_use | `theo_cua_goi` |

Đường gọi có hình yêu cầu riêng, không nhận một cờ để đổi loại cửa. Hai đường đọc
`GET /debts` và `GET /sale-days/{sale_date}/cash-reconciliation` không ghi gì; giống các
đường đọc của lát trước, chưa có lớp quyền đọc riêng. Quyền đọc dữ liệu khi triển khai cần được
Claude xét; lát này không thêm lớp ngoài ADR-089.

## 2. Thứ tự kiểm và đồng hồ

HTTP kiểm hình trước khi đọc người; tiền là số nguyên không âm, trường bắt buộc không được thiếu.
Lý do hoàn không trắng; phương thức là cash hoặc transfer. Xấp tiền có mệnh giá dương, số tiền
không âm và chia hết cho mệnh giá, không trùng mệnh giá trong một yêu cầu.

Sau quyền là khoá dòng → tồn tại → ngày đã ký → điều kiện nghiệp vụ → ghi. Giảm giá dương
T-140 (2026-10-09, ADR-089 Sửa đổi): hai cửa đơn lẻ nhận debt_note. Sau lỗi thân hiện có,
không nợ mà có ghi chú khác null trả 400 invalid_request field debt_note; có nợ mà ghi chú
vắng/null/trắng trả 422 debt_note_required. Ghi chú hợp lệ cắt khoảng trắng hai đầu và cất
bill.debt_note. Tên người nợ vẫn bắt buộc. Nợ tại bàn không đổi, debt_note luôn NULL.
GET /debts trả debt_note trên mỗi dòng, null khi không có.

`ngayban.DongHo` bản thật đọc `now()` của giao dịch; mọi dòng tiền có booked_at dùng cùng mốc
cho booked_at và `sale_date = $n::timestamptz::date`. Pool do `postgres.Open` (`QC-15`) đặt TimeZone của quán,
nên ngày không phụ thuộc múi giờ máy Go. Tiền đầu két và số đếm lấy ngày cùng cách; chúng không
có cột booked_at. Dấu đối soát nhận ngày cần ký từ đường dẫn theo ADR-089 điểm 5.

Cửa tiền giữ khoá tư vấn chung theo ngày đến COMMIT; cửa ký giữ khoá riêng cùng ngày trước khi
đọc phép trừ. Đây là cách thi công điều kiện không ghi tiền vào ngày đã ký: lần ghi đang chạy
phải xong trước phép tính lúc ký, lần đến sau thấy dấu và trả `sale_day_reconciled`.
Khoá chỉ giữ các cửa của lát; sửa tay ngoài cửa không được bảo vệ bởi nó.

## 3. Hoá đơn, hoàn, thu nợ và trả trước

Trao tại quầy chỉ nhận đơn lẻ tới lấy ở in_progress, không còn việc trạm chưa served. Giao xong
chỉ nhận door_delivery ở delivering. Đi nhầm cửa trả `order_handover_mismatch`; sai trạng thái
trả `order_transition_not_allowed`; còn việc trả `order_jobs_not_served`. Số phải trả cộng từ
line_total_vnd của đơn. Ghi bill và gọi `vongdoi.ChuyenDon` trong cùng giao dịch; lỗi ở bất kỳ
bước nào đều lùi cả tiền, trạng thái và vết.

Thu nợ khoá bill trước khi đọc chuỗi. Số còn nợ là min(remaining_vnd), hoặc debt_vnd khi chưa có
lần trả. Lần đầu ghi remaining_before_vnd NULL; mỗi lần sau nối vào số còn lại. Không sửa bill,
không tạo bill mới; danh sách nợ chỉ trả khoản còn dương (ADR-075, YC-10).

Nhận trả trước khoá đơn; chỉ đơn lẻ ở pending_confirmation, confirmed hoặc in_progress được nhận
(suy luận ADR-089). Khi dùng hoặc trả lại, khoá prepayment trước khi đọc mắt cuối; kiểm số lấy theo
từng phương thức, rồi nối đúng một mắt với use_no kế tiếp. Cửa không tự chia số dư. Hoá đơn nhận
phần trả trước do người bấm khai; refund trả lại mang tổng hai phần lấy, source_method_code NULL.
Cả refund và mắt chuỗi cùng sống hoặc cùng lùi.

Hoàn cho hoá đơn giữ phương thức trả, phương thức đã thu, lý do và người bấm. Không có trần hoàn
tiền, theo shop-facts.md §6.4. Hoàn vào ngày mới không sửa doanh thu ngày hoá đơn cũ.

## 4. Phép trừ két và ký ngày

`be/internal/ket/sql/ket_ngay.sql` là bản đọc có chủ ý của `pg_temp.ket_ngay`
(`db/reconcile/prelude.sql`, ADR-089 điểm 6). Giữ từng hạng tử: tiền mặt hoá đơn và phần trả trước,
hoàn cho tiền mặt, hai chiều hoàn chéo, thu nợ, nhận trả trước, trừ trả trước thành doanh thu,
trả lại trả trước bằng tiền mặt, chi tạm ứng và thưởng theo ngày khai. Cửa đọc két nay trừ cả khoản chi của loại trả từ két theo `paid_date`, cùng hình bộ đối chiếu (P3A-01). Không rút gọn công thức.
Đường đọc và cửa ký dùng cùng file này. Gap = counted − opening − expected; expected và gap có thể âm.

Cửa ký xét theo thứ tự ADR-089 điểm 5:

| Điều kiện chặn | Mã và status |
|---|---|
| Thiếu số đếm hoặc tiền đầu két | `cash_day_incomplete` — 409 |
| Đã có dấu đang đứng | `sale_day_already_reconciled` — 409 |
| Còn lượt sổ giấy chưa nhập | `paper_entries_pending` — 409 |
| Gap khác 0 và giải thích vắng/null/trắng | `gap_explanation_required` — 422 |

Chỉ chủ quán được ký, người đứng quầy không phải chủ quán nhận 403 owner_only.
Ngày đủ điều kiện thêm dấu với gap_vnd bằng phép tính đường đọc và gap_explanation đã cắt
khoảng trắng; không gõ cất NULL. Ngày khớp vẫn nhận giải thích nếu có. Trả 201 gồm
reconciled_day_id, sale_date, gap_vnd, gap_explanation. Tạm ứng/thưởng trừ theo paid_date,
dù ghi vào máy hôm khác (lời chủ quán 2026-10-09; ADR-089 Sửa đổi).
Số đếm hoặc đầu két có dòng đầu nhưng không có xấp là dữ liệu ngoài cửa; trigger từ chối ký
với `cash_day_incomplete`.

Khai sổ giấy, hai trường `paper_entries_declared` · `paper_entries_pending` của đường đọc và
bằng chứng chặn ký khi còn lượt giấy: [08-vet-va-nhap-bu.md](08-vet-va-nhap-bu.md)
(P3-11, ADR-095, 2026-10-12). Cửa khai giữ khoá chung của ngày như cửa tiền.

### Đóng ngày cũ không đếm két (TKY-18, 2026-12-28, ADR-187 điểm 3)

`POST /sale-days/{sale_date}/uncounted-closing` nhận `reason`. Cửa giữ khoá riêng của ngày như cửa ký, rồi xét theo thứ tự: ngày đã qua (không thì 400
`invalid_request`, `sale_date`) → đã đóng (`sale_day_closed_uncounted`) → đã có số đếm (`cash_day_counted`) → còn lượt giấy (`paper_entries_pending`) → ghi. Không xét
tiền đầu két: ngày ấy không có phép trừ nào. Ngày đã có số đếm thì đi đường đối soát, kể cả khi thiếu tiền đầu két.

Từ lúc đóng, `ngayban.DaKy` trả đúng, nên **mọi** cửa đang khoá theo ngày đã đối soát cũng trả `sale_day_reconciled`; trigger của số đếm và tiền đầu két giữ cùng luật
ở database. Ba cửa đọc két, ký và sửa số đếm trả `sale_day_closed_uncounted`, không trả lệch 0 đồng. Trạng thái ngày là `uncounted`. Đóng nhầm thì chưa có đường mở lại
*(Claude giữ hẹp như ADR-187; muốn có thì chủ repo chọn)*.

### Sửa số đếm, lịch sử mở lại và ký lại (T-146, 2026-10-12, ADR-096)

`PUT /sale-days/{sale_date}/cash-count` nhận toàn bộ danh sách xấp như cửa đếm, cộng reason
bắt buộc không trắng. Thứ tự: kiểm ngày và thân → quyền chủ quán → khoá riêng của ngày →
chưa từng ký trả 409 sale_day_not_reconciled → mở lại dấu đang đứng nếu có → đặt số mới.
Xấp cũ không được gửi về 0, không xoá; xấp mới thêm qua `ket/ghi_dong_dem`, lớp theo_cua_goi
(Claude duyệt 2026-10-12). Cửa đếm lần đầu cũng gọi cửa này; UPDATE chỉ thuộc `ket/sua_dem`.
Ngày đang mở lại sửa tiếp được, không thêm dòng mở lại trùng dấu. Mở lại, sửa và vết cùng
một giao dịch; lỗi ghi làm lùi tất cả. Vết UPDATE thuộc từng xấp; vết INSERT xấp mới thuộc
phiếu cash_count, giữ hai ảnh có danh sách xấp như ADR-081. Lý do vết là reason đã cắt hai đầu,
người là chủ quán qua quyền. Gửi lại số giống hệt không sinh vết UPDATE giả (trigger hiện có).

Đường đọc trả status là null khi chưa từng ký, reopened khi dấu cuối đã mở lại, reconciled
khi còn dấu đang đứng; reconciliations là chuỗi từ dấu gốc tới mới nhất, gồm người, lúc,
số lệch, giải thích và thông tin mở lại. Đường đọc giữ khoá chung của ngày trong giao dịch
để các số và lịch sử thuộc cùng một lần sửa/ký. Cửa ký nối dấu mới vào dấu cuối đã mở lại;
quy tắc giải thích khi lệch và còn lượt sổ giấy áp như lần đầu. `ngayban.DaKy` vẫn đọc
ngày từng ký, nên các cửa tiền khác không mở theo số đếm.

Các khoá mới của chuỗi và bảng mở lại ánh xạ internal: cửa giữ khoá riêng ngày, tự chọn dấu
trước và ngày; người đã qua quyền, lý do do handler kiểm. Khoá dấu gốc giữ mã từ chối cũ.

## 5. Nhận việc — xét tên từ chối

Mọi tên của bill, debt_collection, prepayment, prepayment_use, refund, opening_float,
opening_float_line, cash_count, cash_count_line và reconciled_day đã được xét ở hợp đồng 0.6.0.

| Nhóm tên | Mã hoặc cách xét | Lý do |
|---|---|---|
| bill_parts_equal_due_check; bill_debtor_iff_debt_check | payment_parts_mismatch; debtor_name_mismatch | giữ ánh xạ từ lát tại bàn; cửa kiểm tổng và tên trước ghi |
| bill_standalone_debt_note_check; reconciled_day_gap_explained_check | debt_note_required; gap_explanation_required | ghi chú nợ đơn lẻ và giải thích ngày lệch bắt buộc |
| bill_debt_note_only_with_debt_check | internal | cửa chặn ghi chú khi không nợ |
| prepayment_use_balance_check | prepayment_balance_exceeded | không lấy quá số dư theo từng phương thức |
| prepayment_one_per_order_key | prepayment_already_received | một khoản cho một đơn |
| opening_float_one_per_day_key; cash_count_one_per_day_key | opening_float_already_declared; cash_count_already_recorded | mỗi ngày một lần khai/đếm |
| reconciled_day_one_per_day_key | sale_day_already_reconciled | mỗi ngày một dấu gốc; ký lại nối dấu đã mở lại |
| uncounted_day_one_per_day_key; uncounted_day_no_cash_count_check | sale_day_closed_uncounted; cash_day_counted | đóng không đếm một lần, và chỉ khi chưa có số đếm |
| debt_collection_amounts_check | debt_overpaid | giữ chuỗi nợ giảm đúng và không âm |
| Bốn tên kết thúc reconciled_day_locked_check | sale_day_reconciled | trigger khoá cả đầu và các dòng xấp của ngày đã ký |
| Hai khoá ngoại từ reconciled_day về số đếm/đầu két; hai has_lines_check | cash_day_incomplete | dấu phải có cả hai số không rỗng |
| Khoá chính; khoá duy nhất trên cột tự tính/bản soi | internal | database sinh định danh; cửa không khai cột tự tính |
| Khoá chuỗi debt_collection và prepayment_use, khoá bill theo đơn/phiên | internal | khoá cha trước đọc mắt cuối/trạng thái, nên cửa không rẽ nhánh hay ghi lần hai |
| Khoá ngoại người, đơn, phiên, bill, prepayment, refund và các bản soi | internal | quyền/tồn tại kiểm trước ghi; khoá giữ cha; trạng thái và tiền ghi cùng giao dịch |
| Điều kiện số tiền, phương thức, lý do, mệnh giá; duy nhất mệnh giá | internal | HTTP kiểm hình; cửa sinh đúng nguồn và đúng số cho mỗi dòng |
| Điều kiện một đích, một đơn vị, trả trước chỉ đơn lẻ, phương thức nguồn chỉ hoàn bill | internal | cấu tạo từng cửa và các tham số cửa gọi giữ hình ấy |
| Các tên bill_paper_* | internal | cửa hiện tại không nhận thông tin nhập bù |
| Bốn tên kết thúc reconciled_day_truncate_check | internal | backend không có đường TRUNCATE |

Các nhóm internal bao phủ những tên còn lại của mười bảng; danh sách từng tên ở
`x-constraint-errors` của hợp đồng. Tên của paper_ledger được xét ở [08-vet-va-nhap-bu.md](08-vet-va-nhap-bu.md);
staff_advance và holiday_bonus thuộc lát ghi của mình.

## 6. Chỗ trống có tên

| Chỗ trống | Hôm nay | Ai gỡ |
|---|---|---|
| Huỷ đơn đã xác nhận | không thêm cửa huỷ; phần trả lại trả trước đã có cửa | P3-10 |
| Sửa dòng tiền, sửa tiền đầu két, nhập bù | không có cửa ở lát này | P3-11 |
| Khoản chi I-029 | đã có bảng và hạng tử loại trả từ két theo ngày khai; cửa ghi, sửa và đọc chỉ cho chủ quán | P2A-05 · P3A-01 |
| Tin nhắn báo có | chưa có chỗ cất, chưa đối soát chuyển khoản bằng tin nhắn | lát sau |
| Quyền đọc của `GET /debts` · `GET /sale-days/{sale_date}/cash-reconciliation` | như mọi đường đọc hiện có, không đòi người gọi — mà `GET /debts` trả **tên người nợ** (`YC-11`); chưa có chương trình chạy thật nên chưa lộ ra đâu | còn mở; trước khi backend chạy thật (Claude, 2026-10-09) |
| I-014 tập 6 — con số đã ký | cửa không ghi tiền vào ngày đã ký; không chụp con số, sửa tay ngoài cửa vẫn chưa có câu bắt | tầng 4; ADR-089 điểm 4 |

Các câu hỏi nằm ở [99-unknowns.md](../99-unknowns.md); tài liệu này không đóng hay trả lời chúng.

## 7. Bằng chứng cần chạy

| Test hoặc lệnh | Chứng minh |
|---|---|
| `TestQC14_HinhDuongTienTruocQuyen` | yêu cầu sai bị chặn trước đọc người/database |
| `TestI012_QuayHoacChuQuanTuChoiNguoiNgoaiQuay` | authz.Run từ chối thiếu người và người ngoài quầy; nhận chủ quán/quầy |
| `be/internal/don/duong_tien_test.go` qua `./scripts/be-check.sh` | một ngày đủ đường tiền ra 0đ; lỗi cài làm cửa và bộ đối chiếu cùng kêu; tiền và trạng thái cùng lùi; vết, quyền, chuỗi và ngày ký |
| `./scripts/check-write-paths.sh --list` | mỗi ô ghi đúng một cửa, các ô dùng chung có cửa riêng |
| `./scripts/check-api-contract.sh --list` | đường gọi, mã, ánh xạ, ma trận và Door bằng nhau |
| `./scripts/gate.sh` | các cổng chung và bộ kiểm backend |

Danh sách này là yêu cầu chạy; kết quả thật nằm trong báo cáo thi công và phần bàn giao của task
sau khi Claude tích hợp.

[↑ đầu file](#top)

## Khách trả từ hôm trước (VDB-10, ADR-188 điểm 6)

`hoadon/dong` nhận `paid_earlier`; điều kiện và lời từ chối ở [04-luong-tai-ban.md](04-luong-tai-ban.md) §4. `hoadon.DocTraTuTruoc` là chỗ đọc duy nhất: bảng đối soát két và
tổng kết một ngày cùng trả `paid_earlier_bills` (bàn, ngày mở, tiền mặt, chuyển khoản). `expected_vnd` và `gap_vnd` không đổi cách tính: két ngày ấy thiếu đúng tổng
`cash_vnd` của danh sách, và ngày lệch vẫn phải có giải thích khi ký. Phần chuyển khoản thì tin báo có nằm ở ngày mở bàn. Bộ đối chiếu `I-021/1` vẫn kêu ngày ấy, đúng như với mọi ngày lệch (ADR-079 điểm 4).

## Giảm giá cả đơn (T-175, ADR-098)

Ba cửa `hoadon/dong`, `hoadon/trao_tai_quay`, `hoadon/giao_xong` nhận `discount_vnd` (mặc định 0) và `discount_customer_name`. Người đã qua quyền cửa phải có `is_owner` để giảm dương, nếu không trả `owner_only`. Có giảm bắt tên khách không trắng; không giảm chỉ nhận tên vắng hoặc null, sai trả `invalid_request` ở `discount_customer_name`. Giảm âm hoặc vượt tổng dòng trả `invalid_request` ở `discount_vnd`. Không trần khác tổng đơn và không bắt lý do. Tổng các phần trả, nợ và giảm bằng `due_vnd`; doanh thu là `due_vnd − discount_vnd`. Không có cửa sửa giảm sau khi ghi, sai đi cửa hoàn. Đường đọc nợ giữ nguyên.
