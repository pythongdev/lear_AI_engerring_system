# Bộ đối chiếu bất biến — mỗi tập "phải rỗng" của pha 1 thành một câu truy vấn chạy được

Pha 2 · bước `P2-11` · viết 2026-09-30 (Claude Code). Tên file đúng đề xuất của kế hoạch pha 2 §5.
Quyết định hình dạng (đơn vị là tập, một lệnh, chứng minh bằng ngày mẫu + lỗi cài): **ADR-066**.

**File này sở hữu:** tập nào của pha 1 thành câu nào; tập nào **chưa** có câu, vì sao, ai nợ; cách
chạy và cách chứng minh bộ câu biết kêu; các chỗ một câu đọc hẹp hơn tập của nó.

**File này KHÔNG sở hữu:**
- **lời của một phép đối chiếu** — cột phải của
  [`03-bao-ve-invariant.md`](../1-system-design/03-bao-ve-invariant.md) §1–§4. Pha 2 **thi hành**,
  không sửa; một tập sai là một `F-XXX` gửi ngược (đúng hình **F-044**);
- **lời của một mệnh đề** — `quality/invariants.md`;
- **câu truy vấn** — chúng nằm ở `db/reconcile/` (một file một mệnh đề, ví dụ `db/reconcile/i004.sql`;
  một khối `-- @@ I-0xx/n` một tập) và `db/reconcile/qd.sql`; file này không chép câu nào (**F-001**);
- **tên bảng · cột · ràng buộc** — file migration (**ADR-053** luật 2); **phép kiểm quy ước** — khối
  `sql` dưới từng `QD-XX` của [`01-quy-uoc-du-lieu.md`](01-quy-uoc-du-lieu.md).

---

## 0. Cách chạy

```text
./scripts/reconcile.sh                   # database làm việc của compose.yaml, sau khi đóng quán
./scripts/reconcile.sh --project <tên>   # database của compose project khác
./scripts/reconcile.sh --codes           # chỉ so danh sách mã, không cần database
./scripts/db-check.sh                    # bộ kiểm: dựng từ số không, chạy lệnh trên + phần chứng minh §3
```

Lệnh in hai nhóm tách nhau (**ADR-053** luật 3): **nhóm `I-0xx/n`** — mỗi tập một dòng `PASS`
(0 dòng) hoặc `FAIL` kèm vài phần tử của tập; **nhóm `QD-XX`** — mọi khối `sql` dưới `### QD-XX` của
`01-quy-uoc-du-lieu.md`, đọc thẳng từ tài liệu, cộng năm câu của `db/reconcile/qd.sql` cho phần cần
danh sách đọc lúc chạy (`QD-02` · `QD-31/b` · `QD-32` · `QD-33/b` · `QD-40/b`). Trước mọi câu, lệnh so
`comm -3` danh sách mã `### I-0xx` ở `quality/invariants.md` với mã có câu, và mã `### QD-XX` với nhóm
quy ước: một mệnh đề mới chưa có câu làm lệnh **đỏ**, không cần ai nhớ cập nhật một con số
(**F-018** · **F-026**) — trừ mệnh đề có dòng hợp lệ ở §2.1, được in `NOTE` kèm người nợ hoặc test tầng 3
(**ADR-070**). Một câu không chạy được là `FAIL`, không phải bỏ qua.

Mọi danh sách mà câu cần đều **đọc lúc chạy** từ owner, không chép: giờ bán và múi giờ
(`shop-facts.md` §1), mã kênh (§2), mã trạm (§3), bảng chuyển trạng thái (`05-vong-doi.md` §5.2 ·
§5.3 · §5.4) đổi tên sang mã qua bảng ánh xạ `QD-40` của các file lát. Lệnh in số phần tử của từng
danh sách, và đỏ khi một danh sách rỗng (**F-017**).

---

## 1. Ánh xạ — tập nào thành câu nào

Số `n` của `I-0xx/n` là **thứ tự của tập** trong ô *Phép đối chiếu* của hàng ấy ở
`03-bao-ve-invariant.md`, đếm từ trái; tập có câu ghi mã câu, tập không có câu trỏ xuống §2. Đo lại
2026-10-05 (`T-133`): **29** mã ở `quality/invariants.md`, **80** câu `I-0xx/n` (đếm mã bằng `--codes`,
đếm câu bằng `cat db/reconcile/i*.sql | grep -c '^-- @@ I-'`; đừng tin con số này — **F-003**).

| Mệnh đề | Tập → câu |
|---|---|
| `I-001` | 1 → `I-001/1` · 2 → `I-001/2` |
| `I-002` | 1 → `I-002/1` · 2 → `I-002/2` · 3 → `I-002/3` |
| `I-003` | 1 → `I-003/1` · 2 → `I-003/2` · 3 → §2 |
| `I-004` | 1 → `I-004/1` · 2 → `I-004/2` · 3 → `I-004/3` · 4 → `I-004/4` · 5 → §2 (phép đọc, **F-044** đã đóng) · 6 → `I-004/6` · 7 → `I-004/7` · 8 → `I-004/8` *(SMN-01, 2026-12-29)* · 9 → `I-004/9` *(phần khách bớt, VDB-12, ADR-191)* · 10 → `I-004/10` *(SMN-17, 2026-12-30)* · 11 → `I-004/11` *(đơn chuyển vào bàn, VDB-13, ADR-192)* |
| `I-005` | 1 → `I-005/1` · 2 → `I-005/2` · 3 → `I-005/3` |
| `I-006` | 1 → **`I-007/1`** (pha 1: *cùng một tập với `I-007`, không đối chiếu hai lần*) · 2 → `I-006/2` |
| `I-007` | 1 → `I-007/1` · 2 → `I-007/2` · 3 → `I-007/3` · 4 → `I-007/4` *(VDB-13, ADR-192)* |
| `I-008` | 1 → `I-008/1` · 2 → `I-008/2` · 3 → `I-008/3` *(T-132, 2026-10-01)* · 4 · 5 → §2 |
| `I-009` | 1 → `I-009/1` · 2 → `I-009/2` · 3 → `I-009/3` · 4 → `I-009/4` · 5 → `I-009/5` *(VDB-13, ADR-192)* |
| `I-010` | 1 → `I-010/1` · 2 · 3 · 4 → §2 · 5 → `I-010/5` *(SMN-17, 2026-12-30)* |
| `I-011` | 1 → `I-011/1` · 2 · 3 → §2 |
| `I-012` | 1 → `I-012/1` · 2 → `I-012/2` · 3 → `I-012/3` · 4 → `I-012/4` |
| `I-013` | 1 → `I-013/1` · 2 → `I-013/2` · 3 → §2 |
| `I-014` | 1 → `I-014/1` · 2 → `I-014/2` · 3 → §2 · 4 → `I-014/4` · 5 → `I-014/5` · 6 → §2 · 7 → `I-014/7` · 8 → `I-014/8` · 9 → §2 · 10 → `I-014/10` *(VDB-13, ADR-192)* |
| `I-015` | 1 → `I-015/1` · 2 → `I-015/2` · 3 · 4 · 5 · 6 → §2 |
| `I-016` | 1 → `I-016/1` |
| `I-017` | 1 → `I-017/1` · 2 → `I-017/2` · 3 → §2 |
| `I-018` | 1 → `I-018/1` · 2 → §2 · 3 → `I-018/3` |
| `I-019` | 1 → `I-019/1` · 2 → §2 |
| `I-020` | 1 → `I-020/1` · 2 → `I-020/2` |
| `I-021` | 1 → `I-021/1` · 2 → §2 · 3 → `I-021/3` · 4 · 5 · 6 → §2 · 7 → `I-021/7` · 8 → `I-021/8` |
| `I-022` | 1 → `I-022/1` · 2 → `I-022/2` · 3 → `I-022/3` · 4 → `I-022/4` · 5 → `I-022/5` |
| `I-023` | 1…6 → `I-023/1`…`I-023/6` · 7 → §2 |
| `I-024` | 1 → `I-024/1` · 2 → `I-024/2` · 3 → `I-024/3` |
| `I-025` | 1 → `I-025/1` · 2 → `I-025/2` · miền tỉ lệ nhắc → `I-025/3` · chuỗi vết danh mục/tỉ lệ → `I-025/4` (T-186/P3A-08, 2026-10-16); danh sách cột cho phép tỉ lệ, vẫn cấm định lượng/kết luận: `db/tests/i025_supply_numbers_entered_by_a_person.sql` |
| `I-026` | 1 · 2 → §2 · 3 → `I-026/3` · 4 → `I-026/4` |
| `I-027` | 1 → `I-027/1` · 2 → `I-027/2` · 3 → `I-027/3` · 4 → `I-027/4` · giờ về sau giờ đến → `I-027/5` (`TQ3-18`) |
| `I-028` | 1 → `I-028/1` · 2 → `I-028/2` · 3 → `I-028/3` · 4 → `I-028/4` · 5 · 6 → §2 |
| `I-029` | đủ loại · tiền · ngày · người/lúc ghi → `I-029/1`; loại đủ tên, nguồn → `I-029/2`; chuỗi vết → `I-029/3`; nguồn két và ngày khai → `I-021/1`; nghĩa tiền hàng/lương do người đọc danh sách, không tự đoán |
| `I-030` | đủ bốn câu → `I-030/1` · ai được làm (tạo, sửa, ẩn, đánh dấu) → `I-030/2` · sự kiện thiếu người/lúc → `I-030/3` · ẩn thiếu người/lúc → `I-030/4`; sửa có vết dùng `I-018/1` |
| `I-031` | gắn việc → `I-031/1` · đủ dấu → `I-031/2` · ai được ghi → `I-031/3` · không rỗng → `I-031/4` · hai giá trị → `I-031/5` · ẩn thiếu người/lúc → `I-031/6` · gắn bài mà thiếu đánh giá hay thiếu lời khi chưa làm được → `I-031/7`; sửa có vết dùng `I-018/1` |
| `I-032` | tên danh mục, tên combo còn hiện (`SMN-13`) → `I-032/1` · món thuộc danh mục → `I-032/2` · ít nhất một món → `I-032/3` · món và số phần → `I-032/4` · giá riêng → `I-032/5` · ngoài buổi → `I-032/6` · ẩn → `I-032/7` · chủ quán (kể cả người xếp món vào danh mục, thêm 2026-10-14 ở P2A-15) → `I-032/8` · chưa bán mà đã lên đơn (`SMN-14`) → `I-032/9` · sổ quyết giá combo do chủ quán ghi, không hoàn tác một lần hoàn tác (`SMN-15`) → `I-032/10`; sửa có vết dùng `I-018`, đơn cũ giữ giá dùng `I-009` |
| `I-033` | hình trạng thái → `I-033/1` · phiên còn hiệu lực khi không hoạt động → `I-033/2` · trực quầy sai người → `I-033/3` · băm hiện hành → `I-033/4` · vai owner thiếu cờ → `I-033/5` · hoạt động thiếu cả mật khẩu lẫn Google còn hiệu lực → `I-033/6` · định danh → `I-033/7` · dấu bản mật khẩu → `I-033/8` · hình phiên → `I-033/9` · hình mã đặt lại → `I-033/10` · sửa phiên kết thúc → `I-033/11` · sửa mã đã dùng → `I-033/12` · người duyệt, khoá hay sửa tài khoản là chủ quán → `I-033/13` (thêm 2026-10-14 ở P2A-15) · mốc phiên quầy ↔ khoảng trực → `I-033/14` · mã đặt lại đã dùng ↔ bản mật khẩu mới và phiên cũ → `I-033/15` (thêm 2026-10-14 ở T-190, hai tập P2A-15 để cho lát backend) · liên kết Google sai hình hoặc trùng → `I-033/16` · gắn sau thiếu vết chính chủ → `I-033/17` · sửa liên kết đã nhả, hay người không phải chính chủ hoặc chủ quán gỡ khỏi tài khoản đã duyệt → `I-033/18` (thêm 2026-12-25 ở T-566) · phiên mở trước lần gỡ Google mà chưa kết thúc → `I-033/19` (thêm 2026-12-25 ở T-567) · lý do từ chối ở tài khoản không bị từ chối → `I-033/20` (thêm 2026-12-28 ở T-583); vết chung `I-018/1` |
| `I-034` | mức theo món của combo → `I-034/1` · dòng combo đủ hình → `I-034/2` · dòng con trỏ đúng → `I-034/3` · đủ suất → `I-034/4` · tiền suất bằng mức tại mốc và mức đã chụp → `I-034/5` · mức khoá trong giờ bán → `I-034/6` · giá combo tại mốc → `I-034/7`; tiền đơn là Σ dòng nên *giá combo cộng mức* là `I-034/5` cộng `I-034/7` |
| `I-038` | khoá ngoại vượt ranh giới → `I-038/1` · người gửi trùng người nhận → `I-038/2` · quyền sửa/xoá tin → `I-038/3` · nội dung/nhãn sai miền → `I-038/4`; sửa tay có vết dùng `I-018/1` |
| `I-039` | ngày vừa có ô vừa báo nghỉ → `I-039/1` · FK ngoài người → `I-039/2` · quyền sửa/xoá vượt giới hạn → `I-039/3` · người ghi dấu sai quyền → `I-039/4`; sửa có vết dùng `I-018/1` |
| `I-040` | tổng tháng vượt trần → `I-040/1` · FK → `I-040/2` · quyền ghi/xoá vượt giới hạn → `I-040/3` · chốt trước giữ chỗ hoặc thiếu chi phí → `I-040/4`; sửa có vết dùng `I-018/1` |
| `I-046` | cờ mục, cờ khoản con và nối → `I-046/1` · một thứ nối nhiều khoản con → `I-046/2` · lệch tên → `I-046/3` · lệch trạng thái ngừng → `I-046/4` · ghi mới hoặc sửa/dời con số sau ngừng → `I-046/5`; sửa có vết dùng `I-018/1` |
| `I-048` | trần 5 chưa bỏ → `I-048/1` · nhiều nhất một mặc định → `I-048/2` · đã bỏ thì không mặc định → `I-048/3` · số người nhận đã chuẩn hoá → `I-048/4`; mốc bỏ ghi một lần, chữ không rỗng có trần, một chủ không đổi, tài khoản đã xoá không thêm → tầng 1 (`db/tests/i048_delivery_address.sql`); sửa có vết dùng `I-018/1` |
| `I-049` | đơn web vào `cancelled` sau dòng gọi lại đầu tiên mà không có dòng → `I-049/1` · dòng trỏ đơn ngoài delivery · pickup hay chưa `cancelled` → `I-049/2` · đơn đã chuyển vào bàn mà có dòng → `I-049/3` *(VDB-13)*; một dòng mỗi đơn, bộ ba gọi cùng có hoặc cùng rỗng, đã gọi không đổi, vai ghi không chèn hay xoá → tầng 1 (`db/tests/t461_order_callback_list.sql`); sửa có vết dùng `I-018/1` |
| `I-050` | một tin hiệu lực mỗi người mỗi ngày làm → `I-050/1` · chỉ người nhận xác nhận → `I-050/2` · không xác nhận tin đã bị thay → `I-050/3` · giờ hẹn về sau giờ hẹn đến → `I-050/4`; xác nhận và mốc thay ghi một lần, xác nhận không ghi ô công → tầng 1 (`db/tests/qln02_arrival_notice.sql`); sửa có vết dùng `I-018/1` |
| `I-051` | số > 0 → `I-051/1` · kỳ tuần mang thứ Bảy → `I-051/2` · một dòng sống mỗi người mỗi kỳ → `I-051/3` · không dòng hay nhịp của chủ quán → `I-051/4` · không khoá ngoại ngoài `person` → `I-051/5`; dòng đã bỏ không đổi, vai ghi không đổi người · kỳ · người ghi, không xoá → tầng 1 (`db/tests/qln06_wage_entry.sql`); sửa có vết dùng `I-018/1` |
| `I-052` | sao 1…5 → `I-052/1` · một lượt hiện hành mỗi (phiên, máy) → `I-052/2` · dòng ẩn đủ người, lúc, lý do → `I-052/3` · sao, chữ, phiên, máy, người viết không đổi, mốc thay một lần, không bỏ ẩn → `I-052/4` (đọc vết) · không khoá ngoại ngoài `table_session` và `person` → `I-052/5`; vai ghi không sửa sao · chữ, không xoá, `rating_ref` không đổi → tầng 1 (`db/tests/t520_table_session_feedback.sql`); hạn hết ngày bán → tầng 3 (`T-521`) |
| `I-053` | số > 0 → `I-053/1` · một dòng sống mỗi người mỗi ngày hiệu lực → `I-053/2` · không mức của chủ quán → `I-053/3` · không khoá ngoại ngoài `person` → `I-053/4`; dòng đã bỏ không đổi, vai ghi không đổi người · ngày hiệu lực · người ghi, không xoá → tầng 1 (`db/tests/tq318_leave_time_hourly_rate.sql`); sửa có vết dùng `I-018/1` |
| `I-054` | mỗi khoản chi còn sống đi đúng một đường vào lãi → `I-054/1` · phần theo ngày của khoản chi cộng đúng cả khoản, tháng hoá đơn là mùng 1 → `I-054/2` · phần theo ngày của khoản thưởng cộng đúng cả khoản → `I-054/3`; số tuần công chia lại đúng bằng số đã điền, và cửa đọc trừ đúng từng khoản → tầng 3 (`be/internal/tongket/tq321_loi_lai_http_test.go`, `be/internal/tiencong/vao_lai_test.go`) |
| `I-055` | tổng trả một mối không vượt tổng mua nợ → `I-055/1` · mối ẩn không còn nợ → `I-055/2`; ngày của lần trả từ két vào `I-021/1`; cùng lãi như trả ngay → tầng 3 (`be/internal/khoanchi/tky19_test.go`) |
| `I-056` | thuộc một trong bảy phần, đủ tên, bước, tiêu chí → `I-056/1` · video là một mã YouTube → `I-056/2` · ẩn đủ cặp → `I-056/3`; sửa có vết dùng `I-018/1`; không đè bản mới hơn, chỉ chủ quán ghi → tầng 3 (`be/internal/daotao/dtn01_test.go`) |
| `I-057` | một dấu đã xem mỗi người mỗi bài → `I-057/1` · phần chọn thêm không đôi, đúng sáu phần, bỏ đủ cặp → `I-057/2`; trạng thái suy từ lần ghi cuối, bấm cho chính mình, người học chỉ thấy của mình → tầng 3 (`be/internal/daotao/dtn02_test.go`) |

Vế mà pha 1 đã nói thẳng là **không có tập** (`I-022` vế ngược, `I-023` vế *không đoán được*, hai vế
của `I-024`) không có dòng nào ở đây: chúng là kịch bản của `quality/invariants.md`, không phải phép
đọc trên dữ liệu. Với admin (P2A-07, 2026-10-01), `I-025` cũng **chưa có tập** cho thao tác
bán hàng sinh con số đủ dấu hay sửa có vết hợp lệ, và cho vế *máy không giữ thứ gì để tự tính*;
`I-027` **chưa có tập** cho vế *không sinh khoản trừ*, *người khác tick hộ trên máy chủ quán*;
*ghi chú huỷ bắt buộc và người được huỷ* còn để trống, chờ **U-071**.

I-035 (T-263, 2026-10-27): `I-035/1` tìm tài khoản không số không thư;
`I-035/2` tìm số sai dạng; `I-035/3` đọc khoá ngoại bảng khách tới người,
trực quầy hoặc tài khoản người làm; `I-035/4` tìm đơn ngoài delivery/pickup mang
tài khoản khách. Mỗi câu có file lỗi cùng số ở `db/reconcile/proof/`.
TKK-01 (2026-12-11, Claude Code, ADR-156): `I-035/1` coi `deleted_phone` · `deleted_email` là dấu liên lạc của
tài khoản đã xoá; `I-035/5` tìm tài khoản đã xoá còn số, Gmail, `sub` chưa nhả hay phiên mở, và tài khoản
chưa xoá mang cột `deleted_*`. `I-048/1…4` ở `db/reconcile/i048.sql`; mỗi câu có file lỗi cùng số.
T-461 (2026-12-13, Claude Code, ADR-159): `I-049/1…2` ở `db/reconcile/i049.sql`; mỗi câu có file lỗi cùng
số. `I-049/1` đọc hẹp hơn tập: mốc *sau migration* lấy là `listed_at` nhỏ nhất của bảng (lược đồ không giữ giờ
migration), nên khi bảng chưa có dòng nào thì một trigger hỏng từ đầu không bị câu này thấy — test tầng 1 giữ ca ấy.

QLN-02 (2026-12-14, Claude Code, ADR-160): `I-050/1…3` ở `db/reconcile/i050.sql`; mỗi câu có file lỗi cùng số.
QLN-06 (2026-12-17, Claude Code, ADR-166): `I-051/1…5` ở `db/reconcile/i051.sql`; mỗi câu có file lỗi cùng số.
T-520 (2026-12-21, Claude Code, ADR-173): `I-052/1…5` ở `db/reconcile/i052.sql`; mỗi câu có file lỗi cùng số. `I-052/4` chỉ thấy lần đổi để lại vết; lần đổi tắt trigger vết thì `QD-52` kêu.
TQ3-18 (2026-12-24, Claude Code, ADR-182): `I-053/1…4` ở `db/reconcile/i053.sql`, thêm `I-027/5` và `I-050/4`; mỗi câu có file lỗi cùng số.
TQ3-21 (2026-12-25, Claude Code, ADR-182): `I-054/1…3` ở `db/reconcile/i054.sql`; mỗi câu có file lỗi cùng số. Ba câu đọc cách chia khai trên dòng, viết lại phép chia bằng SQL; chúng không gọi code Go, nên phần Go do test tầng 3 giữ.
TKY-19 (2026-12-28, Claude Code, ADR-187): `I-055/1…2` ở `db/reconcile/i055.sql`; mỗi câu có file lỗi cùng số. Hàm két của `prelude.sql` bỏ khoản mua nợ khỏi *chi từ két* và thêm lần trả nợ từ két.
DTN-01 (2026-12-29, Claude Code, ADR-189): `I-056/1…3` ở `db/reconcile/i056.sql`; mỗi câu có file lỗi cùng số.
DTN-02 (2026-12-29, Claude Code, ADR-189): `I-057/1…2` ở `db/reconcile/i057.sql`, `I-031/7` ở `db/reconcile/i031.sql`; mỗi câu có file lỗi cùng số.
T-566 (2026-12-25, Claude Code, ADR-183): `I-033/16` … `I-033/18` ở `db/reconcile/i033.sql`, mỗi câu có file lỗi cùng số; `/6`, `/13`, `/16`, `/17`, `/18` thêm file lỗi thứ hai cho vế còn lại. `I-033/6` và `I-033/13` nới cho tài khoản chỉ có Google và cho vết tự gắn; ngày mẫu có cả hai ca.
T-567 (2026-12-25, Claude Code, ADR-183 điểm 9): `I-033/19` tìm phiên mở từ trước lần gỡ Google mà chưa kết thúc tới lúc ấy, có file lỗi cùng số.
T-583 (2026-12-28, Claude Code, ADR-183 điểm 10): `I-033/20` tìm lý do từ chối nằm ở tài khoản không phải bị từ chối, hoặc sai hình, có file lỗi cùng số; ngày mẫu có dòng cũ không lý do và dòng duyệt lại.
`I-033/7` chỉ xét username/email khi có giá trị theo ADR-131; thiếu cả hai liên hệ
thuộc `I-035/1`.

I-038 (CHAT-12, 2026-11-04): bốn câu trong db/reconcile/i038.sql đọc ranh giới
khoá ngoại, người gửi/nhận, quyền shop_app và miền nội dung/nhãn việc.
Mỗi câu có file lỗi cùng số ở db/reconcile/proof/; tập câu kêu phải đúng tập khai.
Vế *tin riêng chỉ người gửi, người nhận hoặc quầy đọc được* là tầng 3, thuộc
cửa đọc của CHAT-13. Test db/tests/i038_station_message.sql kiểm việc gửi tin
không đổi nội dung bảng khác; phép đọc dữ liệu tĩnh không thay thế kịch bản ấy.

I-039 (CHAT-30, 2026-11-04): bốn câu trong db/reconcile/i039.sql đọc ngày có
cả ô công và báo nghỉ còn hiệu lực, ranh giới FK, quyền shop_app và người ghi
dấu. Mỗi câu có file lỗi cùng số, tập kêu phải đúng tập khai. Cờ chủ quán đọc
hiện hành; câu thứ tư không tái dựng thời điểm tự huỷ. Test I-039 kiểm luật
thời điểm, dấu một lần và nội dung bảng khác không đổi; người báo là người
của phiên và suy loại nghỉ thuộc tầng 3, cửa CHAT-31.

I-040 (CHAT-35, 2026-11-04): bốn câu trong db/reconcile/i040.sql đọc tổng
tháng theo giờ Việt Nam (dòng treo tính bằng giữ chỗ), FK, quyền shop_app và
phần chốt sai mốc/thiếu chi phí. Mỗi câu có file lỗi cùng số, tập kêu đúng
tập khai. Test I-040 giữ trần ngày, biên tháng, dấu một lần và miền cột;
không lần gọi nào thiếu giữ chỗ, tính giữ chỗ theo bảng giá cấu hình và chốt
bằng giữ chỗ khi không biết mức dùng thuộc tầng 3, backend CHAT-03.

I-046 (KC-19, 2026-11-30): năm câu trong db/reconcile/i046.sql đọc cờ và nối
của khoản con với mục chi, số khoản con nối một thứ, tên, trạng thái ngừng và
con số ghi mới hoặc sửa/dời sau mốc ngừng. Câu cuối đọc `created_at` của con số
và hai ảnh `supply_item_id` trong `record_revision` khi có lần sửa; thứ đã mở
lại mất mốc ngừng cũ nên không còn đối chiếu được lần ngừng ấy. Mỗi câu có
file lỗi cùng số, tập kêu phải đúng tập khai. Test
`db/tests/kc02_supply_expense_link.sql` kiểm ràng buộc và trigger ở cửa ghi.

---

## 2. Tập chưa có câu — vì sao, ai nợ

Bốn lý do, không lý do nào là *"khó viết"*: **(A)** dữ liệu tập cần đọc **chưa có chỗ cất** trong
lược đồ; **(B)** tập **không có phần tử nào tồn tại được** trong hình lược đồ đã chọn — không cài
được lỗi nào để chứng minh một câu cho nó biết kêu, nên viết câu là viết một câu không bao giờ được
chấm (kế hoạch pha 2 §7 luật 3); **(C)** tập của pha 1 **sai** — `F-XXX`; **(D)** tập không phải một
tính chất của dữ liệu.

| Tập (thứ tự ở ô pha 1) | Trạng thái | Vì sao | Ai nợ |
|---|---|---|---|
| `I-003` tập 3 — bàn kẹt: đủ hai điều kiện mà không Trống | chưa có câu | (B) bàn **không** có cột trạng thái (`02-luoc-do-ban-hang.md` §3); *Trống* đọc ra từ chi tiết, nên "đủ điều kiện mà không Trống" không có dữ liệu nào để mâu thuẫn | — (đúng theo cấu tạo) |
| `I-004` tập 5 — phần của đơn đã Huỷ trên phép đọc nhu cầu | không có câu — đúng theo cấu tạo | (C) tập là một **phép đọc**, không phải dữ liệu: việc Chưa làm của đơn Huỷ nằm lại đúng luật; pha 1 viết lại tập 2026-10-09 (**F-044** đóng), kiểm ở tầng 3 bằng test qua cửa của bảng nhu cầu | — |
| ~~`I-008` tập 2 — đơn tạo trong khoảng tạm dừng~~ | **có câu 2026-10-01** — `I-008/2` | chỗ cất `order_intake_pause` dựng ở `T-132` (`YC-34`, **ADR-078**, đóng **F-050**) | — |
| ~~`I-008` tập 3 — đơn ba kênh khách tự bấm trong khoảng quán không nhìn thấy đơn~~ | **có câu 2026-10-01** — `I-008/3` | chỗ cất `shop_blind_spell` dựng ở `T-132`; khoảng tính từ lúc quán hết nhìn thấy (`U-061`) | — |
| `I-008` tập 4 — đơn hai kênh nhân viên bị chặn nhầm | chưa có câu | (A) lần từ chối tạo đơn không để lại bản ghi | pha 3 |
| `I-008` tập 5 — đơn tạo trước khi điều kiện đóng mà bị chạm chỉ vì điều kiện ấy | chưa có câu | (A) **chỉ còn** lý do huỷ đọc được bằng máy: hai khoảng đã có chỗ cất từ `T-132` (2026-10-01), nhưng một đơn bị huỷ trong khoảng mà lý do là chữ tự do của vết thì máy không tách được *huỷ vì khoảng vừa đóng* với *khách tự huỷ* — một câu đoán sẽ kêu oan | pha 3 — cửa huỷ |
| `I-010` tập 2 — tổ hợp khác tổ hợp khách gửi | chưa có câu | (A) không cất yêu cầu gốc (`03-luoc-do-menu-gia.md` §5) | pha 3 quyết có cất hay không |
| `I-010` tập 3 — yêu cầu bị từ chối vẫn sinh dòng | chưa có câu | (A) lần từ chối không để lại bản ghi | pha 3 |
| `I-010` tập 4 — dòng hợp lệ tại mốc bị đánh dấu hỏng vì menu đổi sau | chưa có câu | (B) lược đồ không có dấu *hỏng* hay *chặn* nào trên dòng đơn | — (đúng theo cấu tạo) |
| `I-011` tập 2 — lần đổi thành phần trong giờ bán không có bằng chứng lời nhắc | chưa có câu | (A) không cất lời nhắc | pha 3 |
| `I-011` tập 3 — lần đổi giá bị nhắc nhầm như đổi thành phần | chưa có câu | (A) như trên | pha 3 |
| `I-013` tập 3 — kênh không có lượt kiểm ra đúng giá §4.8 | chưa có câu | (D) tính chất của bộ test theo kênh, không đọc được trên dữ liệu | pha 3 — test của cửa tính giá |
| `I-014` tập 3 — tổng báo cáo khác tổng hai nguồn | chưa có câu | (A) lược đồ không cất báo cáo; phép cộng hai nguồn là của chính `I-005/3` | pha 3 — con số báo cáo |
| `I-014` tập 6 — con số dựng lại hôm nay khác con số đã đối soát hôm ấy | chưa có câu | (A) dấu đối soát xong (`T-133`, **ADR-079** điểm 7) không mang con số nào; cửa không ghi tiền vào ngày đã ký (ADR-089 điểm 4, [đường tiền](../3-be/06-duong-tien.md)), không chụp con số; sửa tay ngoài cửa vẫn chưa có câu bắt | tầng 4; `P3-09` giữ ở cửa |
| `I-014` tập 9 — trả lại trả trước làm giảm doanh thu | chưa có câu | (A) đọc con số doanh thu của báo cáo; công thức của `I-005/3` đã tách dòng *trả lại* khỏi dòng *hoàn* | pha 3 — con số báo cáo |
| `I-015` tập 3 — phần không mang phương thức / ghi gộp | chưa có câu | (B) một lần thu là một dòng `bill`, mỗi phương thức một cột (`04-luoc-do-duong-tien.md` §1) | — (đúng theo cấu tạo) |
| `I-015` tập 4 — các phần rơi vào hai ngày | chưa có câu | (B) mọi phần trên một dòng, một `booked_at` | — (đúng theo cấu tạo) |
| `I-015` tập 5 — tổng chuyển khoản khác tin nhắn báo có | chưa có câu | (A) không cất tin nhắn báo có; **F-048** chỉ đòi số đếm két và dấu đối soát, `T-133` không nhận phần này | chủ repo — chưa bước nào nhận |
| `I-015` tập 6 — tổng tiền mặt không khớp két | chưa có câu | trỏ sang `I-021` tập 1 — pha 1 nói *mệnh đề ấy là `I-021`*; câu ấy là `I-021/1` | — (một tập, một câu) |
| `I-017` tập 3 — lần đóng phiên bị từ chối vì tiền | chưa có câu | (A) lần từ chối không để lại bản ghi | pha 3 |
| `I-018` tập 2 — lần ghi đè của hai người không dựng lại được bản người trước | chưa có câu | (A) không cất phiên thao tác nào; từ bước 20 mọi lần sửa có vết (**F-046** gỡ ở `T-138`), nên bản người trước đọc được từ bản trước của vết người sau — câu cho tập này chưa viết | pha 3 |
| `I-019` tập 2 — hai dòng nhu cầu chung một khoá / một khoá tách hai dòng | chưa có câu | (B) không dòng nhu cầu nào được cất: bảng nhu cầu cộng lại từ `station_job` theo khoá gom (`05-luoc-do-san-xuat.md` §1) | pha 3 — hàm gom của màn bếp đọc đúng khoá; test của nó |
| `I-021` tập 2 — trừ vào đúng một ngày bán | chưa có câu | (A) không có cột ngày két thứ hai; `I-021/1` trừ mọi tạm ứng/thưởng và khoản chi của loại mang nguồn két theo paid_date, dù ghi hôm khác (§4) | T-140; P2A-05 thêm khoản chi của loại mang nguồn két |
| `I-021` tập 4 — ngày chưa có tiền đầu két bị đọc là lệch | chưa có câu | (A) đọc cách **báo cáo** gọi tên ngày ấy; về phía dữ liệu, `I-021/1` bỏ qua ngày thiếu tiền đầu két và `reconciled_day_opening_float_fkey` không cho bấm xong (`T-133`) | pha 3 — màn đối soát |
| `I-021` tập 5 — phép trừ chạy trên tổng gộp | chưa có câu | (A) đọc phép trừ của báo cáo | pha 3 |
| `I-021` tập 6 — con số doanh thu có cộng tiền đầu két | chưa có câu | (A) đọc con số của báo cáo; tiền đầu két ở bảng riêng, ngoài mọi cột tiền đã thu (**`I-021`** tầng 1) | pha 3 |
| `I-023` tập 7 — lần đổi mã chạm phiên đang mở | chưa có câu | (B) cửa `qr_code_issue` không chạm phiên hay lượt gọi, và phiên không mang mốc đổi trạng thái nào để so với lần đổi mã | — (đúng theo cấu tạo) |
| `I-026` tập 1 — tổng và cộng dồn | chưa có câu | (B) tổng không có chỗ cất (**ADR-071**) | — (đúng theo cấu tạo) |
| `I-026` tập 2 — hiệu số | chưa có câu | (B) hiệu số không có chỗ cất (**ADR-071**) | — (đúng theo cấu tạo) |
| `I-028` tập 5 — không phải tiền bán hàng | chưa có câu | (B) không cột nào nối khoản sang doanh thu hay tiền đã thu (**ADR-073**) | — (đúng theo cấu tạo) |
| `I-028` tập 6 — rời két | chưa có câu | (A) trỏ sang `I-021` tập 2; mọi khoản vào hạng tử *chi từ két* theo paid_date | như `I-021` tập 2 |

`I-030` không có tập dữ liệu cho cờ xong không tồn tại, sự kiện hoặc việc đã bị xoá mất,
và người khác bấm hộ trên máy đang mở. Test
`db/tests/i030_assigned_task_names_assignee_and_marks.sql` đọc lược đồ, đánh dấu rồi gỡ,
ẩn rồi đọc lại; không coi các phần ấy là đã được câu đối chiếu chấm.
`I-030/2` đọc cả vết sửa của hai bảng, dùng người sửa và lúc sửa; trực quầy theo khoảng
`[started_at, ended_at)`, còn cờ chủ quán đọc từ `person.is_owner` hiện hành vì không có
lịch sử cờ này. Người hoặc mốc thiếu được các câu đủ dấu và `I-018/1` gọi tên.

`I-031` không có tập dạng dữ liệu cho chỗ trỏ tệp (đọc lược đồ và kiểm khoá tệp theo
ADR-107), hay phần đã bị xoá mất, kể cả ghi nhận cũ bị thay mất khi không còn dấu để đọc.
Test `db/tests/i031_task_guide_and_training_record.sql` đọc lược đồ, ghi hai lần rồi ẩn và đọc lại;
file lát [17-luoc-do-dao-tao.md](17-luoc-do-dao-tao.md) nêu giới hạn kho tệp.
`I-031/3` chỉ xét ghi nhận có lúc ghi, đọc khoảng trực quầy `[started_at, ended_at)` và
cờ `person.is_owner` hiện hành như `I-030/2`; thiếu người/lúc thuộc `I-031/2`.
Vết sửa của cả hai bảng dùng tập chung `I-018/1`, không nhân đôi câu và lỗi cài.

`I-032` chưa có tập cho món chưa xếp bị chặn bán (lần bị chặn không sinh dữ liệu),
không cộng từ giá món (giá đặt có thể tình cờ bằng tổng), và phần đã xoá mất (không còn dấu).
Kiểm bằng đọc lược đồ và kịch bản của `db/tests/i032_category_and_combo_own_price.sql`;
vết sửa dùng tập chung `I-018`, đơn cũ giữ giá dùng `I-009`, không viết lại câu.
`I-032/6` chỉ xét vết có lúc, đọc giờ và múi giờ qua tham số owner như `I-011`;
`I-032/8` đọc cờ chủ quán hiện hành như `I-030/2`, không xét trực quầy.
T-315 (ADR-142, 2026-11-10): món/số suất cũng chỉ đổi ngoài giờ bán; lần từ chối không
sinh dữ liệu nên kiểm bằng `be/internal/combo/cap_nhat_test.go`, không coi `I-032/6`
(chỉ đối chiếu đổi giá) là đã kiểm vế đổi món. `db/tests/i032_combo_retirement.sql`
kiểm rút món giữ lịch sử và ít nhất một dòng còn dùng. Ảnh combo nullable, khoá tệp có CHECK;
vết đổi ảnh dùng `I-018`, không thêm câu cộng tiền.
Ý định và giới hạn ở [18-luoc-do-danh-muc-combo.md](18-luoc-do-danh-muc-combo.md).

`I-034/4` đọc thành phần combo tại mốc khoá: dòng tạo trước mốc và chưa rút lúc ấy, số phần từ vết
`menu_combo_item` (`I-018`). Câu chỉ kêu khi lịch sử tại mốc lệch số suất đã ghi; lỗi cài dời vết về trước mốc
để chứng minh. `I-034/5` cũng chọn đúng dòng thành phần tại mốc khi món từng bị rút rồi thêm lại.
Vế *giá khách gửi bị bỏ* không có
tập (giá gửi không được cất); kiểm bằng test của cửa ghi (T-196).
`I-034/6` đọc giờ và múi giờ qua tham số owner như `I-032/6`. Kịch bản database ở
`db/tests/i034_combo_on_order.sql`; ý định ở [20-luoc-do-ban-combo.md](20-luoc-do-ban-combo.md).

### 2.1 Mệnh đề chưa có câu — chưa có lát hoặc hành vi ở tầng 3

Ngày 2026-09-30, Claude chọn theo ADR-070; T-123 thi công: chỉ nhận dòng có đúng một mã
`I-0xx` trong backtick, đủ *vì sao* và *ai nợ* (không rỗng hoặc chỉ `—`). Trạng thái là
`chưa có lát`, hoặc `hành vi — tầng 3` cho lý do (D) (bổ sung 2026-11-25 theo phiếu T-380 của Claude).
Dòng hành vi phải nêu trong *vì sao* ít nhất một tên test cùng mã dạng `TestI0xx_…`, cho phép đuôi
`*` như `TestI041_*`, và có hàm `func TestI0xx_…` khớp trong file `*_test.go` dưới `be/`.
Mã ở `quality/invariants.md` chưa có câu và có dòng hợp lệ được in `NOTE` kèm người nợ (chưa có lát)
hoặc tên test (hành vi); dòng PASS đếm riêng mã hành vi. Phép kiểm chỉ đọc tên hàm, không chạy test.
Mã thiếu câu ngoài danh sách, dòng sai hình hoặc không tìm được test hành vi làm lệnh đỏ.
Dòng có mã không thuộc invariant hoặc đã có câu cũng làm lệnh đỏ; bước viết câu phải gỡ dòng
của mệnh đề ấy trong cùng thay đổi.

| Mệnh đề | Trạng thái | Vì sao | Ai nợ |
|---|---|---|---|
| `I-041` | hành vi — tầng 3 | (D) gói gửi model và danh sách công cụ không được cất ở đâu (ADR-139 điểm 2 · 5) — không có dữ liệu để đọc; giữ ở tầng 3 bằng `TestI041_*` trong `be/internal/troly/` | không ai — giữ ở tầng 3 |
| `I-042` | hành vi — tầng 3 | (D) giao dịch mở lúc chờ model, thử lại và suy giảm là hành vi, không phải dữ liệu; giữ ở tầng 3 bằng `TestI042_*` trong `be/internal/troly/` | không ai — giữ ở tầng 3 |
| `I-043` | hành vi — tầng 3 | (D) server không cất gói gửi model hay kết quả công cụ, sổ gọi model không có người/phiên (ADR-139 điểm 2 · 5 · 7(a) · 9) — không có dữ liệu để đối chiếu danh sách theo quyền lúc chạy hoặc tên/id lọt ra; giữ ở tầng 3 bằng `TestI043_DanhSachCongCuTheoLop`, `TestI043_CongCuKiemLaiQuyenLucChay`, `TestI043_ChieuTongQuanBoNguoi` trong `be/internal/troly/` | không ai — giữ ở tầng 3 |
| `I-044` | hành vi — tầng 3 | (D) server không cất lượt chat hay đề xuất (ADR-139 điểm 2; ADR-140 điểm 2), sổ gọi model không có người/phiên (ADR-139 điểm 5) — không thể gắn lần đổi bảng nghiệp vụ với một lượt chat; việc công cụ chỉ dựng đề xuất rồi người bấm gọi cửa màn tay là hành vi (ADR-140 điểm 1 · 2 · 8); giữ ở tầng 3 bằng `TestI044_CongCuGhiChiDungDeXuatVaDungLuot`, `TestI044_DuongHoiGiaoViecKhongGhiKhongLo`, `TestI044_DuongHoiDaoTaoKhongGhiKhongLo`, `TestI044_DuongHoiNguyenLieuKhongGhiKhongLo` trong `be/internal/troly/` | không ai — giữ ở tầng 3 |
| `I-045` | hành vi — tầng 3 | (D) phần dữ liệu (không cột giá, không trỏ chéo khách, gỡ một lần) đã chặn ở tầng 1 bằng `db/tests/yt03_customer_favourite.sql`; phần còn lại là ai được đọc, sửa — hành vi của cửa theo phiên, không để lại dấu trong bảng để đối chiếu (ADR-145 điểm 1 · 3 · 4); giữ ở tầng 3 bằng `TestI045_*` trong `be/internal/yeuthich/` | không ai — giữ ở tầng 3 |
| `I-047` | hành vi — tầng 3 | (D) cửa tra chỉ đọc, không để lại dấu nào trong bảng để đối chiếu ai đã đọc đơn nào (ADR-151 điểm 2 · 3 · 4); giữ ở tầng 3 bằng `TestI047_*` trong `be/cmd/server/` | không ai — giữ ở tầng 3 |

T-263 (2026-10-27) đã có đủ bốn câu cho I-035 theo phiếu lược đồ. Hai dòng trên thêm 2026-11-05 (Claude, CHAT-03).

---

## 3. Chứng minh bộ câu biết kêu

`./scripts/db-check.sh` bước 6, trên database dựng từ số không + dữ liệu mồi (`08-du-lieu-moi.md`):

1. **Chính lệnh chạy sau khi đóng quán** chạy trên dữ liệu mồi ⇒ mọi câu **0 dòng**.
2. **Ngày bán mẫu đúng** — `db/reconcile/proof/baseline.sql`: phiên bàn QR + gọi thêm, nhóm ghép
   hai bàn ghi nợ rồi thu nợ sáng hôm sau, đơn giao trả trước đủ, đơn tới lấy có một lần hoàn chéo
   phương thức, đơn hotline huỷ và trả lại tiền trả trước, một thứ đã làm của đơn huỷ chuyển sang bàn
   chờ đúng thứ ấy, đổi mã QR, tiền đầu két, trực quầy, một khoản tạm ứng và một khoản thưởng lễ Tết
   (thêm 2026-10-01, `P2A-04`: để phép số âm của `QD-21` có dòng mà thử — `work/findings.md` F-054;
   lúc ghi đặt trong chính ngày khai từ `T-133`, nên chúng vào hạng tử *chi từ két*); tối ấy chủ quán
   đếm két và bấm đối soát xong (`T-133`: số đếm cộng theo dòng tiền mặt, không theo hạng tử của
   `I-021` — hai cách cộng phải ra cùng một số); mọi lần sửa khai lý do, nên mọi lần chuyển
   trạng thái có vết. Qua mọi ràng buộc hoãn như lúc `COMMIT` ⇒ mọi câu **0 dòng**. Một câu xanh vì
   chưa có đơn nào không chứng minh nó không đỏ nhầm. P2A-07 (2026-10-01) thêm con số nguyên liệu
   mua vào/đã dùng và một lần sửa có lý do, ô chủ quán tick cho vài người với một ô huỷ có ghi chú
   rồi tick lại, và một lần sửa có lý do cho khoản tạm ứng.
3. **Mỗi file lỗi** — `db/reconcile/proof/<mã>.sql`, một savepoint trên ngày mẫu: cài **một** chỗ sai
   vào **dữ liệu hay lược đồ** — tập có ràng buộc tầng 1 giữ thì lỗi **gỡ ràng buộc ấy trước**, đúng ca
   câu truy vấn sinh ra để bắt (`03-bao-ve-invariant.md` §0 luật 2). Trạng thái sau lỗi phải qua mọi
   ràng buộc còn lại (`SET CONSTRAINTS ALL IMMEDIATE`) — không có lỗi nào chỉ đứng được vì giao dịch
   chưa `COMMIT`. Tập câu kêu phải **bằng đúng** tập khai ở dòng đầu `-- kêu:` của file: thiếu là câu
   điếc, thừa là câu kêu oan. Không câu truy vấn nào bị sửa để nó đỏ.
4. `comm -3` giữa mọi mã câu và **mã đầu** của các file lỗi ⇒ rỗng: mỗi câu có ít nhất một lỗi nhắm
   vào nó.

Một lỗi làm kêu **nhiều** câu thì khai đủ, kèm một dòng vì sao — ví dụ gỡ ràng buộc kiểm của
`debt_collection` cũng làm các cột tiền của bảng ấy mất ràng buộc không âm, nên `QD-21` và `QD-22`
kêu cùng `I-005/3`: nhóm quy ước bắt đúng lần gỡ ràng buộc mà nhóm mệnh đề bắt hệ quả của nó.
Từ `T-133` (2026-10-05) ngày mẫu đã đếm két, nên mọi lỗi đổi tiền mặt, tiền đầu két hay khoản tạm ứng,
thưởng của ngày ấy mà số đếm đứng yên đều kêu thêm `I-021/1`, và `I-012/2` khi chỗ lệch không khớp đúng
một thao tác — mười ba file lỗi cũ khai thêm hai mã ấy, mỗi file một dòng vì sao.

---

## 4. Câu đọc hẹp hơn tập của nó, và cách đọc của phiên — 2026-09-30

Mỗi dòng là **lựa chọn của phiên**, chưa có lời chủ repo; đổi được, nhưng đổi ở đây trước khi câu
làm khác.

- **Lần đổi mất vết chỉ còn đến từ đường vượt database.** Tới 2026-10-09 vết ở chế độ mềm (**F-046**):
  lần sửa không khai lý do không để lại vết. Từ bước 20 (`T-138`, **ADR-092**) database từ chối lần ấy,
  trừ một ngoại lệ hẹp — khách QR gọi thêm kéo phiên *Chờ thanh toán → Đang phục vụ* (**F-060**), mà
  `I-016/1` không thấy. Còn lại, một lần đổi không vết chỉ có khi ai đó vượt database (chủ lược đồ tắt
  trigger vết), và các câu đọc từ vết — `I-009/1` · `I-016/1` · `I-017/2` · `I-018/1` · nhánh *sửa* của
  `I-011/1` và `I-021/7` · `QD-33/b` — không thấy nó. Lần đổi **giá** menu vượt vết làm hàm *giá tại
  mốc* đọc giá hiện hành, nên `I-013/1` kêu ở mọi dòng cũ mang giá trước: tiếng kêu ấy đúng — nó chỉ
  ra một lần sửa mất vết — nhưng nó mang mã `I-013`, không mang mã `I-018`. Lỗi cài cần lần đổi mất vết
  thì tắt đúng các trigger vết của một bảng rồi bật lại (hàm `bc_vet` của `db/reconcile/proof/baseline.sql`).
- **Người sửa của `I-018/1`** (2026-11-16, `T-339`, Claude quyết định): danh sách bảng được miễn
  người sửa được đọc từ định nghĩa ràng buộc `record_revision_person_check` trong catalog,
  không chép tên bảng — migration là owner (**ADR-053** luật 2).
  Danh sách chép tay đã lệch hai lần ở `T-270` và `CHAT-35`.
  Khi ràng buộc bị gỡ, mọi vết người sửa rỗng đều kêu.
  Ngày mẫu có hai ca hợp lệ từ `T-339`: vết của `customer_email_verification` và `model_call`
  đều có người sửa rỗng.
- **Thêm một dòng con không có vết.** Vết cập nhật chụp lần **sửa** một dòng đã có; lần **thêm** một
  dòng con vào một bản ghi đã có — thêm món vào đơn, thêm thành phần vào suất, thêm xấp mệnh giá vào
  tiền đầu két — không để lại *ai thêm*. `I-024/3`, `I-011/1`, `I-021/7` đọc đúng hình ấy và **kêu**
  cả ở lần thêm hợp lệ. Ghi thành **F-047** (`work/findings.md`). **Gỡ 2026-10-05 (`T-137`,
  **ADR-081**):** lần thêm có khai lý do để lại một vết trên bản ghi cha (bản trước không có dòng, bản
  sau có); ba câu nay chỉ kêu dòng thêm sau cha mà **không** có vết thêm của chính nó — tới bước 20 là
  lần thêm không khai lý do (chế độ mềm, **F-046**), từ bước 20 chỉ còn lần thêm vượt database. Lỗi cài
  `i011_1` · `i021_7` · `i024_3` tắt trigger vết của bảng con trước khi thêm (`T-138`).
- **`I-016/1` so với bảng §5 hôm nay**, không với bảng tại lúc chuyển: §5 chưa có lịch sử phiên bản
  đọc được bằng máy. Bảng đổi thì một lần chuyển cũ đúng luật cũ có thể kêu.
- **Lúc đóng phiên** là mốc `booked_at` của hoá đơn phiên — phiên không có cột mốc đóng
  (`I-003/2`, `I-002/3`).
- **`I-002/2`**: đơn Huỷ không vào tổng — trừ khi hoá đơn của phiên có một lần hoàn và số phải trả
  bằng đúng tổng **cả** đơn huỷ: đọc là đơn đã Hoàn thành rồi mới huỷ sau khi đóng (`shop-facts.md`
  §6.19), tiền đi đường hoàn.
- **`I-002/2`, `I-020/1`, `I-020/2`, `I-004/9`** đọc số đã gọi từ view `order_line_remaining`, tức phần còn lại sau khi khách bớt (VDB-12, 2026-12-30). `I-004/2`, `I-004/4` đọc số lúc gọi: chúng đếm mọi việc đã nổ, kể cả việc đã dừng.
- **`I-004/2`** (`SMN-19`, 2026-12-31, Claude Code): trạm gắn hay gỡ cách lúc nổ đơn dưới 5 giây, dài nhất của một giao dịch, thì
  đơn có đủ việc hay không có việc nào ở trạm ấy đều đạt; số việc lẻ vẫn kêu. Trước đó gỡ trạm trúng lúc đang duyệt là đơn ấy kêu mãi.
- **Đơn chuyển vào bàn** (VDB-13, 2026-12-31): `I-049/1` không đòi dòng gọi lại cho đơn đã có dòng ở `sales_order_seating`; mọi câu đọc trạm hay thành phần tại lúc nổ việc lấy lúc nổ của đơn cũ, vì lượt mới nhận đúng tập việc ấy chứ không nổ lại.
- **`I-004/6`** loại đơn vị có ghi chú bánh làm sai còn hiệu lực: thứ ấy đã đối soát
  (`T-127`, **ADR-077**, lời đóng **U-064**). Ghi chú đã huỷ thì đơn vị về lại tập; thứ chưa chuyển,
  chưa ghi chú vẫn kêu. Không bàn nào chờ là người đứng quầy quyết ở tầng 4.
- **`I-007/2`**: một lần thu gộp hiện ra là hoá đơn **thu nhiều hơn** chính đơn của nó. Hoá đơn thu
  **ít** hơn là `I-015`, không phải thu gộp.
- **`I-008/1`**: hai đầu giờ bán tính là **trong** giờ.
- **`I-012/2`** (`T-133`, 2026-10-05, **ADR-079** điểm 6): một chỗ lệch của phép trừ két *chỉ ra được*
  một thao tác khi trong ngày có **đúng một** thao tác chạm tiền — hoá đơn, thu nợ, trả trước, hoàn, tạm
  ứng, thưởng — mang một phần tiền bằng đúng độ lớn chỗ lệch. Không có, hay hơn một, là chỗ lệch vô danh.
  Câu chỉ đọc **vế tiền mặt**: tin nhắn báo có không có chỗ cất (`I-015` tập 5). Lỗi hai thao tác bù
  nhau thành một chỗ lệch bằng phần tiền của một thao tác thứ ba thì câu không phân biệt được.
- **Ngày khai khoản chi** (T-140, 2026-10-09, ADR-089 Sửa đổi): hàm ket_ngay trừ tạm ứng
  và thưởng theo paid_date, không bỏ qua ngày có ngày khai khác ngày ghi. Hai bản ở cửa và bộ
  đối chiếu giữ cùng hạng tử. Chủ quán ký ngày lệch phải ghi giải thích; `I-021/1` vẫn kêu dù đã ký.
- **`I-021/3`** chỉ in ngày có **hơn một** con số tiền đầu két; ngày **chưa có** con số nào là *chưa
  đối soát xong* (tập 4 của pha 1, **ADR-037**), không phải lệch.
- **Chuỗi vết đứt (P2A-07, 2026-10-01).** `I-025/2` · `I-028/4` đọc dòng đã có vết đúng bảng,
  đúng dòng: bản sau mới nhất (theo `revised_at, id`) khác dòng hiện tại, hoặc bản trước của một
  vết khác bản sau của vết liền trước. Dòng chưa từng có vết thì lần sửa vượt vết không câu nào
  thấy — từ bước 20 chỉ còn đường vượt database (**F-046** gỡ ở `T-138`). Hai ảnh và dòng hiện tại so theo **giá trị** của kiểu dòng
  (`jsonb_populate_record`), không theo chữ của ảnh: ảnh in mốc `timestamptz` theo múi giờ của phiên
  ghi, nên so chữ thì một phiên đọc đặt múi giờ khác làm mọi dòng có vết kêu oan — Claude thấy lúc
  duyệt, khi lỗi cài `qd32` (đổi múi giờ) làm hai câu này kêu theo.
- **Tên trùng theo phép bằng của cột (P2A-07, 2026-10-01).** `I-026/4` so bằng chính cột `name`;
  hai tên chỉ khác hoa thường không bị đọc là trùng. Dữ liệu mồi `P2A-06` đã gộp chúng, lần thêm
  tay sau thì chưa.
- **Toàn bộ lịch sử, không lọc theo ngày.** Một chỗ sai của hôm qua còn kêu mỗi tối cho tới khi được
  sửa có vết. Lọc theo một ngày bán là việc của màn đối soát — pha 3.
- **Kết nối qua `docker compose`** — database làm việc của máy phát triển. Kết nối tới database chạy
  thật là pha 5 (`work/backlog.md` T-109).

---

## 5. Bước sau đọc gì ở đây

| Bước | Lấy gì |
|---|---|
| `P2-13` | §3 — lệnh và phần chứng minh chạy trong `./scripts/db-check.sh`; §2 là danh sách tập chưa được chấm, đọc trước khi tick cổng |
| `P2A-05` | Đã thêm `I-029/1`…`I-029/3` và ba lỗi cài cùng số; `ket_ngay` đọc khoản chi của loại mang nguồn két theo ngày khai. Ngày mẫu thêm hai nguồn và số đếm trừ khoản két cùng lượt. |
| `P2-14` | §1 — mỗi mã `I-0xx` có câu; file này không nhắc đường gọi hay màn hình nào của pha 3 · pha 4 |
| pha 3 | §2 các dòng *pha 3* — mỗi chỗ cất mới là một migration, kèm câu và file lỗi mới ở `db/reconcile/`; §4 — phần còn mở của **F-060** (**F-047** gỡ ở `T-137`, **F-046** gỡ ở `T-138`) |
| chủ repo | §2 dòng *chủ repo* còn lại — tin nhắn báo có (`I-015` tập 5). Số đếm két và dấu đối soát xong: `T-133`, 2026-10-05 |

## Giảm giá cả đơn (T-175, ADR-098)

Từ bước 23, `I-005/1`, `I-005/3` và `I-015/1` · `I-015/2` đọc số sau giảm (`due_vnd − discount_vnd`) để so với phần trả và nợ. `I-012` đọc số tiền sau giảm của thao tác. `I-002/2` và `I-007/2` vẫn dùng tổng dòng trước giảm; không trừ giảm khi so hoá đơn với dòng đơn. Phép trừ két vẫn đọc phần tiền mặt. `TestI021_NgayCoGiamGiaRa0dLech` chạy các câu tiền liên quan do `scripts/reconcile.sh --emit-queries` xuất trên ngày/hoá đơn đã giảm, đồng thời so phép trừ két và dấu ký qua HTTP.

T-267 (2026-10-28, ADR-132): I-035/3 dùng mẫu customer_* nên đã phủ
customer_google_identity; không thêm phép đối chiếu. Test i035_google_identity.sql
kiểm liên kết duy nhất, chỉ thêm và không trỏ người của quán.

T-270 (2026-10-29, ADR-133): I-035/1 nhận pending_email là liên lạc của khách; I-035/3 phủ cả customer_email_verification bằng mẫu bảng khách.
