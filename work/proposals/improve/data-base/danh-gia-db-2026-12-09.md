# Đánh giá database theo checklist plugin `database-design` — 2026-12-09

> **ĐỀ XUẤT, CHƯA ÁP DỤNG — FILE NÀY KHÔNG SỞ HỮU GÌ.**
>
> - **Là gì:** bản rà schema `shop` theo checklist của plugin `database-design` (wshobson/agents,
>   skill `postgresql-table-design`), viết theo yêu cầu của chủ repo ngày **2026-12-09**
>   (*"hãy tạo file md note lại những đánh giá trên … đưa ra backlog để sửa và test"*). Người viết:
>   Claude Code (Opus 5.5). Plugin **không được cài** (bộ kiểm tra auto mode chặn lệnh cài); Claude
>   đọc ba file checklist của nó và áp tay lên migration cùng database dev.
> - **Nối tiếp:** lượt rà 2026-11-16 ở [`comment.md`](comment.md) cùng thư mục. Sáu mục của lượt ấy
>   đã thành task và đã vào migration: T-339 (bộ đối chiếu vết), T-340 (bảy chỉ mục đường đọc),
>   T-341 (thu quyền sửa dòng đơn), T-342 (ngày bán khớp mốc), T-343 (khoá ngày đã ký). File này
>   **không lặp lại** chúng.
> - **Trái `CLAUDE.md` §2 ở chỗ nào:** không chỗ nào. Schema vẫn do `db/migrations/` sở hữu, quy ước
>   code do `docs/product/2-db/10-quy-uoc-code.md`, trạng thái task chỉ ở `work/backlog.md`.
> - **Muốn áp dụng:** mở task trong `work/backlog.md` cho từng mục ở §4. Đừng làm theo file này khi
>   chưa có task.

## 1. Đã đo trên gì

Database dev `banhcuon-db-1` (PostgreSQL 17), schema `shop`, đã chạy tới migration
`20261204130000_danh_gia_ghi_chu` (56 bước, 75 bảng). Mọi số dưới đây lấy từ catalog
(`pg_constraint`, `pg_index`, `pg_attribute`) và `EXPLAIN` ngày 2026-12-09, chỉ đọc, không ghi gì
vào database. Dữ liệu dev là dữ liệu mẫu: bảng lớn nhất là `record_revision` khoảng 24,6 nghìn dòng,
`station_job` và `production_batch_item` khoảng 10 nghìn dòng; phần lớn bảng còn lại dưới 50 dòng.

## 2. Những điểm đạt — nên giữ

Schema đạt gần hết các luật cốt lõi của checklist. Cả 75 bảng đều có khoá chính `bigint` sinh bằng
identity, đúng khuyến nghị số một. 130 cột mốc thời gian đều là `timestamptz`; không có kiểu nào
checklist bảo tránh (`varchar`, `char(n)`, `serial`, `money`, `timestamp` không múi giờ — chỗ
`timestamp` duy nhất là biến cục bộ đổi sang giờ Việt Nam trong `20261104180000_so_goi_model`).
Tiền cất bằng số nguyên đồng `bigint`; checklist khuyên `NUMERIC`, nhưng tiền Việt không có phần lẻ
nên số nguyên là lựa chọn đúng, và hai cột `numeric` còn lại là lượng nguyên liệu, không phải tiền.

Không có `ON DELETE CASCADE` nào trong 163 khoá ngoại, và đó là cố ý: `QD-50` cấm xoá cứng bằng cách
thu quyền DELETE của vai ứng dụng. Dự án còn dùng những thứ checklist xếp vào loại nâng cao: 115
trigger giữ bất biến, ba ràng buộc `EXCLUDE USING`, và chỉ hai cột `jsonb` (bản chụp trước/sau của
`record_revision`, đều `NOT NULL`) — đúng ý *jsonb chỉ cho dữ liệu bán cấu trúc*.

## 3. Phát hiện

### 3.1 Khoá ngoại không có chỉ mục — 108 trên 163

PostgreSQL không tự tạo chỉ mục cho cột khoá ngoại; checklist nhấn mạnh phải tự thêm. Ở đây 108
khoá ngoại không có chỉ mục nào đứng đầu bằng một cột của khoá. 64 trong số đó trỏ tới `person`
(các cột *ai ghi*, *ai ẩn*, *ai huỷ*…).

**Mức ảnh hưởng hiện tại thấp, vì hai lý do.** Thứ nhất, cái giá lớn nhất của khoá ngoại thiếu chỉ
mục là khi **xoá** dòng cha: PostgreSQL phải quét cả bảng con và giữ khoá. Dự án không bao giờ xoá
(`QD-50`), nên giá này bằng không. Thứ hai, dự án đã chọn cách thêm chỉ mục **theo đường đọc có đo
EXPLAIN** (T-340), không thêm đại trà. Phần lớn 64 khoá tới `person` chỉ được đọc theo chiều ngược
(nối từ bảng con về `person` để lấy tên — dùng khoá chính của `person`, không cần chỉ mục ở bảng
con), và 26 khoá không câu SQL nào trong `be/` lọc theo.

**Nhưng có một nhóm đường đọc tìm dòng con theo đúng cột khoá ngoại mà chưa có chỉ mục.** Đã đối
chiếu bằng `grep` câu SQL trong `be/internal/**/sql/`:

| Bảng (cột) | Câu đọc trong `be/` | Ghi chú |
|---|---|---|
| `expense (expense_item_id)` | `khoanchi/sql/khoa_cac_khoan.sql`, `khoan_con_dang_dung.sql`, `doc_khoan_con.sql`; `tongket/sql/nguyen_lieu.sql` | sổ khoản chi chỉ thêm, phình theo ngày |
| `expense (expense_category_id)` | `khoanchi/sql/loai_dang_dung.sql`, `doc_loai.sql` | như trên |
| `login_session (account_id)` | `taikhoan/sql/ket_thuc_phien/khep.sql` | mỗi lần đăng nhập ghi một dòng |
| `customer_session (customer_account_id)` | `khach/sql/ket_thuc_phien/khep.sql` | như trên, phía khách |
| `customer_favourite_line (customer_account_id)` | `yeuthich/sql/doc_dong.sql`, `bo_tim/go_dong.sql` | mỗi lần mở trang Yêu thích |
| `customer_favourite_set (customer_account_id)` | `yeuthich/sql/doc_bo.sql` | như trên |
| `assigned_task_mark (assigned_task_id)` | `giaoviec/sql/doc.sql`, `doc_cua_toi.sql` | sub-query theo từng việc |
| `assigned_task_guide (assigned_task_id)` | `giaoviec/sql/doc.sql`, `doc_cua_toi.sql` | như trên |
| `assigned_task (assignee_person_id)` | `giaoviec/sql/doc_cua_toi.sql` | việc của tôi |
| `staff_advance (worker_person_id)` | `nhanvien/sql/doc_khoan_cua_nguoi.sql` | trang Nhân viên |
| `holiday_bonus (worker_person_id)` | `nhanvien/sql/doc_thuong_le_tet.sql` | trang Nhân viên |

`EXPLAIN` hôm nay cho cả ba mẫu đã thử (`login_session`, `expense`, `production_batch_item`) là
`Seq Scan`. Với dữ liệu mẫu nhỏ, quét cả bảng vẫn nhanh — đây là **nợ sẽ tới khi dữ liệu thật dồn
lên**, không phải chỗ chậm đang thấy. Danh sách trên là suy ra từ `grep`, chưa đo từng câu; một số
câu nằm trong sub-query nên phải đo bằng câu thật của backend chứ không bằng câu rút gọn.

**Không đề xuất thêm chỉ mục** cho: `record_revision (person_id)` (backend chỉ `GROUP BY` sau khi
lọc theo `target_table_code` — đã có chỉ mục của T-340); `production_batch_item (station_job_id)`
(backend đọc qua `live_station_job_id`, đã có chỉ mục duy nhất, và qua `production_batch_id`); các
cột *ai ẩn / ai huỷ / ai xoá*.

### 3.2 Chỗ trống luật: khoá ngoại mới không bị buộc phải quyết chuyện chỉ mục

Không quy ước `QC-XX` nào nói một khoá ngoại mới có cần chỉ mục hay không, và không gate nào nhắc.
T-340 là lần sửa thứ nhất cho đúng loại thiếu sót này; nếu mục 3.1 thành task thì đó là lần thứ
hai — đủ điều kiện *"đã tốn hai lần"* của `CLAUDE.md` §3.8 để thêm một phép kiểm.

### 3.3 Hai cảnh báo của checklist mà Claude cho là cố ý — chưa xác nhận hết

Có 30 chỉ mục duy nhất trên cột cho phép NULL mà không có `NULLS NOT DISTINCT`, và 5 cột boolean cho
phép NULL (`table_session.is_closed`, `sales_order.is_door_delivery`,
`production_batch.is_rolled_back`, `order_line.is_combo_line`, `order_line.parent_is_combo_line`).
Phần lớn theo mẫu cột `id_if_…` / cột phụ mà dự án dùng làm đích khoá ngoại có điều kiện, ở đó nhiều
NULL là điều mong muốn. Email và số điện thoại của `account` / `customer_account` cũng nên cho nhiều
NULL vì không phải ai cũng khai. Đây là **suy luận từ tên cột**; chưa đọc từng migration để xác nhận
từng cái.

## 4. Backlog đề xuất — sửa và test

Mã dưới đây là mã tạm của đề xuất; khi mở thật, mỗi mục lấy một mã `T-XXX` mới trong
`work/backlog.md`. Thứ tự đề nghị: DB-A → DB-B → DB-C; DB-D làm lúc nào cũng được.

### DB-A — Thêm chỉ mục cho các đường đọc tìm dòng con theo khoá ngoại (L1)

Đi đúng khuôn T-340: đo trước, thêm, đo sau, mỗi chỉ mục một chú thích nói câu nào đọc nó.

Acceptance (viết trước khi sửa):

- **A1** — Đo trước: với mỗi dòng của bảng §3.1, chạy `EXPLAIN (ANALYZE)` **câu thật** trong
  `be/` trên một container được bơm đủ dữ liệu (đề nghị: 10 000 dòng cho bảng con, 100 tài khoản /
  việc). Dòng nào không đổi kế hoạch khi có chỉ mục thì **bỏ khỏi task**, ghi lý do. Số đo ghi vào
  mục chi tiết của task.
- **A2** — Một migration mới `db/migrations/<mốc>_chi_muc_khoa_ngoai.up.sql` tạo các chỉ mục không
  duy nhất còn lại sau A1, tên theo `QC-10` (`<bảng>_<ý>_idx`), `CREATE INDEX` thường (mỗi file một
  giao dịch, `QC-05`), mỗi cái một dòng chú thích trỏ tới file SQL đọc nó. File `.down.sql` gỡ
  đúng các chỉ mục ấy theo thứ tự ngược.
- **A3** — `docs/product/2-db/07-thu-tu-migration.md` có bước mới và đường lùi.
- **A4** — Đo sau: cùng câu, cùng dữ liệu, kế hoạch dùng chỉ mục (`Index Scan` / `Bitmap Index
  Scan`); dán hai bản EXPLAIN trước/sau.

Test:

- `./scripts/db-check.sh` xanh — dựng lại từ số không, chạy cả xuôi lẫn lùi.
- `./scripts/be-check.sh` xanh — chỉ mục không đổi hành vi đọc ghi nào.
- `./scripts/gate.sh` xanh.

Phạm vi dự kiến: `db/migrations/*_chi_muc_khoa_ngoai.*`, `docs/product/2-db/07-thu-tu-migration.md`,
`work/backlog.md`. Ai làm: Codex thi công trong worktree riêng, Claude đo và duyệt (như T-340).

### DB-B — Phép kiểm: khoá ngoại mới phải có chỉ mục hoặc có lý do (L1, cần quyết của chủ repo)

Biến §3.2 thành thứ máy bắt được, để khoá ngoại thứ 164 không âm thầm thêm vào nhóm thiếu chỉ mục.

Acceptance:

- **B1** — Một test SQL trong `db/tests/` (ví dụ `qc_fk_has_index_or_reason.sql`) đọc catalog: mọi
  khoá ngoại trong schema `shop` hoặc có chỉ mục đứng đầu bằng một cột của khoá, hoặc tên ràng buộc
  nằm trong một danh sách miễn có lý do. Danh sách miễn ban đầu = các khoá còn thiếu sau DB-A, mỗi
  dòng một lý do ngắn (*chỉ đọc theo chiều về cha*, *không câu nào lọc theo*…).
- **B2** — Test đỏ khi cài lỗi: thêm tạm một khoá ngoại không chỉ mục, không lý do → test đỏ; gỡ →
  xanh. Ghi lại output cả hai lượt.
- **B3** — Một quy ước mới trong `docs/product/2-db/10-quy-uoc-code.md` (mã `QC-XX` kế tiếp) nói
  luật và trỏ tới test. Vì đây là luật mới cho mọi lát lược đồ sau, cần chủ repo đồng ý và một ADR
  ngắn trong `docs/decisions.md`.

Test: chính test B1 (chạy trong `db-check`), cộng lượt cài lỗi B2, cộng `./scripts/gate.sh` xanh.

Câu cần chủ repo quyết trước khi mở: **danh sách miễn đặt ở đâu** — trong chính file test (gọn, một
chỗ) hay một file `*.ignore` có lý do như các gate 1b/1c/1d (cùng khuôn với phần còn lại của repo).

### DB-C — Thêm chỉ mục khi bán thật đã có số (L1, chờ pha 5)

Sau khi quán bán thật một thời gian (T-109, pha 5), chạy lại phép đo của §3.1 trên bản sao dữ liệu
thật, kèm `pg_stat_user_tables.seq_scan` / `idx_scan`, để bắt những đường đọc mà `grep` không thấy.
Việc này không nên làm bây giờ vì dữ liệu mẫu không phản ánh độ lớn thật.

### DB-D — Xác nhận 30 chỉ mục duy nhất cho phép NULL và 5 boolean cho phép NULL là cố ý (L0)

Đọc migration tạo từng cột ở §3.3, xác nhận mỗi cái thuộc mẫu `id_if_…` hay có lý do nghiệp vụ. Cái
nào không có lý do thì mở một `F-XXX` trong `work/findings.md`; cái nào có thì không cần làm gì. Test:
không đổi schema thì không có test; nếu dẫn tới sửa thì sửa đó thành task L1 riêng với test từ chối
trong `db/tests/`.

## 5. Cách tái lập các số trong file này

Các câu catalog chạy bằng vai `shop_owner` trên container dev:

```bash
docker exec -i banhcuon-db-1 psql -U shop_owner -d banhcuon
```

```sql
-- khoá ngoại không có chỉ mục nào đứng đầu bằng một cột của khoá
WITH fk AS (SELECT conrelid, conname, conkey, confrelid FROM pg_constraint
            WHERE contype = 'f' AND connamespace = 'shop'::regnamespace)
SELECT conrelid::regclass, conname, confrelid::regclass FROM fk
WHERE NOT EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid = fk.conrelid
  AND (string_to_array(i.indkey::text, ' ')::int2[])[1] = ANY (fk.conkey))
ORDER BY 1;
```

## 6. Lượt rà thứ ba — 2026-12-10

Claude Code, theo lời chủ repo *"tiếp tục improve database"* rồi *"bạn hãy làm tiếp"*. DB-A…DB-D đã xong (T-422, T-423,
T-424); DB-C là T-425, chờ pha 5. Lượt này đọc catalog của database dev (75 bảng) và đọc code backend, chỉ đọc, xét những loại
chưa xét ở hai lượt trước: chỉ mục trùng, độ dài chữ, quyền, thời hạn, độ lớn bảng vết.

- **Chỉ mục trùng hay thừa:** không có cái nào (không chỉ mục không duy nhất nào là tiền tố của chỉ mục khác cùng bảng).
- **Thời hạn câu lệnh và giao dịch:** vai `shop_app` có `statement_timeout`, `lock_timeout`,
  `idle_in_transaction_session_timeout` đều bằng 0, nhưng **không cần sửa**: mọi lượt đọc ghi của backend đi qua
  `postgres.InTx` với hạn 5 giây (`be/internal/platform/postgres/postgres.go`, ADR-082 điểm 2), pgx huỷ câu và đóng kết nối
  khi hết hạn nên giao dịch treo không giữ khoá mãi. Claude đã nêu nhầm điều này với chủ repo ở lượt đầu, sửa lại cùng ngày.

### DB-E — Thân JSON không bị giới hạn kích thước (L1) → **T-431**

Chỉ ba cửa tải tệp bọc thân bằng `http.MaxBytesReader`; mọi cửa JSON khác, kể cả cửa công khai tạo đơn web và lượt gọi QR,
đọc thân không giới hạn. Một middleware giới hạn thân không phải multipart là lớp chặn thô, rẻ, không đổi hợp đồng.

### DB-F — Chữ người gõ không có độ dài tối đa (L2) → **T-432**

76 cột `text` không có CHECK độ dài; hợp đồng có `maxLength` ở 4 trường (đều của chat); backend chỉ kiểm độ dài câu chat, tin
hộp tin, tên bộ Yêu thích. `sales_order.customer_name` và `sales_order.contact_note` không có CHECK nào. Mỗi lần sửa dòng, cả
chuỗi bị chụp hai lần vào `record_revision`. Cần chủ repo chọn con số trước khi làm.

### DB-G — Bảng vết phình chủ yếu vì trạng thái bánh (ghi vào T-425)

`record_revision` 48 MB trên dev; 20,6 / 24,6 nghìn dòng là `station_job` đổi trạng thái. Chưa có cách giữ hay gom vết, và
bảng giữ bản chụp dữ liệu cá nhân (U-108). Không sửa trên dữ liệu mẫu; đo cùng T-425.
