# Database của quán đã được thiết kế qua những bước nào?

Dành cho một bạn sinh viên dev mới vào dự án, đã biết `SELECT`, `INSERT` và
khóa ngoại nhưng chưa từng thiết kế dữ liệu cho một nghiệp vụ thật.
Biên soạn ngày **2026-11-30**, dựa trên nền commit **`bee52dc`**.

**Bài này không sở hữu fact, lệch thì owner thắng.** Tên bảng, cột, kiểu và
ràng buộc thuộc [db/migrations/](../../../db/migrations/); ý định và lý do
thuộc [docs/product/2-db/](../../product/2-db/); lời bất biến thuộc
[quality/invariants.md](../../../quality/invariants.md). Các sơ đồ dưới đây
là bản đọc để học tại nền commit trên, không phải chỗ sửa schema hay chốt luật.
Dữ kiện quán vẫn ở [shop-facts.md](../../../master_plan/shop-facts.md).

[Bài nhập môn database](nhap-mon-database.md) giúp bạn biết **schema có gì**.
Bài này đi theo câu hỏi khác: **vì sao phải thiết kế theo thứ tự ấy, mỗi bước
để lại bằng chứng gì, và hôm nay thêm một bảng thì phải đi qua những đâu**.
Không cần học thuộc tất cả bảng. Hãy đi theo một yêu cầu, lần tới migration,
rồi đọc test và phép đối chiếu của chính yêu cầu ấy.

## 1. Bức tranh lớn: câu hỏi của quán đi trước hình bảng

Một sơ đồ có nhiều bảng chưa chứng minh rằng quán đọc lại được một lần thu
hay biết ai sửa dữ liệu. Vì vậy, repo bắt đầu từ dữ kiện và luồng công việc,
sau đó viết yêu cầu dữ liệu và những điều cần được bảo vệ. Khi tới pha 2,
người thiết kế đã có đề bài và cách chấm, thay vì tự đoán luật từ tên màn hình.
Cách chia pha có nguồn ở **ADR-035**, còn kế hoạch pha 2 ở **ADR-049**, cùng
trong [sổ quyết định](../../decisions.md).

Ví dụ, hãy mở **YC-08** ở
[yêu cầu dữ liệu pha 1](../../product/1-system-design/04-yeu-cau-du-lieu.md),
rồi đối chiếu `bill.booked_at`, `bill.created_at` và `paper_ledger` trong
[lát người và vết](../../product/2-db/06-luoc-do-nguoi-va-vet.md). Đó là cách
một câu hỏi về việc đọc lại lịch sử dẫn tới những mốc riêng trong schema.
Nếu bắt đầu bằng một cột ngày chung chung, lúc cần phân biệt hai mốc ta mới
phát hiện dữ liệu cũ không còn đủ thông tin.

### S1 — Các phụ thuộc của toàn quy trình

Mũi tên liền giữa các bước pha 2 dưới đây lấy **đúng cột Cần xong trước** của
[kế hoạch pha 2 §6](../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md).
Ký hiệu nối từ nhiều bước vào một bước nghĩa là phải đủ các đầu vào đó.
`P2-04` tới `P2-08` ở cột ấy được trải thành cả năm cạnh; tương tự,
`P2-03` tới `P2-12` trước `P2-13` được trải thành mười cạnh. Các cạnh nét đứt
chỉ đường đọc hoặc giao sang lane khác, không thêm điều kiện vào bảng kế hoạch.

```mermaid
flowchart TB
    facts["Dữ kiện quán<br/>master_plan/shop-facts.md"]
    subgraph phase_one["Pha 1: đề bài và cách bảo vệ"]
        inv["Bất biến<br/>quality/invariants.md"]
        req["Yêu cầu dữ liệu<br/>docs/product/1-system-design/04-yeu-cau-du-lieu.md"]
        guard["Tầng bảo vệ<br/>docs/product/1-system-design/03-bao-ve-invariant.md"]
        day["Mốc và ngày bán<br/>docs/product/1-system-design/02-thoi-gian-ngay-ban.md"]
        ready["Đầu vào pha 1 đã có nguồn"]
        inv --> ready
        req --> ready
        guard --> ready
        day --> ready
    end
    facts --> inv
    facts --> req
    facts --> guard
    facts --> day
    subgraph phase_two["Pha 2: nơi cất và bằng chứng"]
        p01["P2-01: ranh giới và từ vựng"]
        p02["P2-02: Gate 1d hiểu vùng pha 2"]
        p03["P2-03: quy ước dữ liệu"]
        p12["P2-12: DBMS và quy ước code"]
        subgraph slices["Năm lát có phụ thuộc riêng"]
            p04["P2-04: bán hàng lõi"]
            p05["P2-05: menu và giá"]
            p06["P2-06: đường tiền"]
            p07["P2-07: sản xuất theo mẻ"]
            p08["P2-08: người và vết"]
        end
        p09["P2-09: migration và đường lùi"]
        p10["P2-10: dữ liệu mồi"]
        p11["P2-11: bộ đối chiếu"]
        p13["P2-13: diễn scenario và chấm cổng"]
        p14["P2-14: rà ranh giới và pointer"]
        p01 --> p02
        p01 --> p03
        p03 --> p12
        p03 --> p04
        p03 --> p05
        p03 --> p06
        p03 --> p07
        p03 --> p08
        p12 --> p04
        p12 --> p05
        p12 --> p06
        p12 --> p07
        p12 --> p08
        p04 --> p06
        p04 --> p07
        p06 --> p08
        p04 --> p09
        p05 --> p09
        p06 --> p09
        p07 --> p09
        p08 --> p09
        p04 --> p10
        p05 --> p10
        p04 --> p11
        p05 --> p11
        p06 --> p11
        p07 --> p11
        p08 --> p11
        p10 --> p11
        p03 --> p13
        p04 --> p13
        p05 --> p13
        p06 --> p13
        p07 --> p13
        p08 --> p13
        p09 --> p13
        p10 --> p13
        p11 --> p13
        p12 --> p13
        p13 --> p14
    end
    ready -.-> p01
    ready -.-> p07
    p14 --> gate["Cổng pha 2<br/>docs/product/2-db/11-cong-chat-luong-pha-2.md<br/>Đủ bằng chứng và chủ repo ký chuyển pha"]
    gate --> phase_three["Pha 3: quyền, cửa ghi và hợp đồng"]
    p03 -.-> admin["Lane P2A: yêu cầu admin rồi dựng từng lát"]
    p08 -.-> admin
    admin -.-> later["Lát thêm sau: tiếp tục cùng quy trình kiểm"]
    gate -.-> later
```

Thứ tự số không phải thứ tự thi công: `P2-12` đứng trước năm lát vì cần biết
DBMS để viết ràng buộc chạy thật. Đoạn văn nói về khả năng song song trong kế
hoạch được viết khái quát hơn bảng phụ thuộc; sơ đồ này theo bảng, chẳng hạn
`P2-06` vẫn cần `P2-04` và `P2-08` vẫn cần `P2-06`. Thứ tự migration vật lý
còn phụ thuộc bảng mà mỗi file SQL sửa; xem S7, đừng lấy S1 làm lệnh chạy SQL.

## 2. Những khái niệm dùng trong hành trình

**Bất biến** là một mệnh đề cần giữ đúng qua các thao tác, có mã để truy nguồn.
Bài này không phát biểu lại luật: chẳng hạn luật về bản chụp giá ở **I-009**,
luật về vết cập nhật ở **I-018**, xem
[owner bất biến](../../../quality/invariants.md). **Yêu cầu dữ liệu** mang mã
`YC` đặt hai câu hỏi: có đọc ra được thông tin cần thiết không, và có dựng
được trạng thái sai mà yêu cầu đã nêu không? Đó là đề bài, chưa phải tên bảng.

**Tầng bảo vệ** trả lời ai chịu trách nhiệm giữ một vế của bất biến. Một
ràng buộc database có thể chặn cấu trúc sai; một giao dịch giữ nhiều lần ghi
cùng thành hoặc cùng hủy; code nghiệp vụ quyết những việc được giao cho nó;
con người và thủ tục cần vết để kiểm lại; đối chiếu tìm lỗi đã lọt qua.
Năm tầng và nghĩa vụ pha 2 nằm ở **ADR-050** trong
[sổ quyết định](../../decisions.md). Đây không phải năm bước SQL chạy lần
lượt, và một bất biến có thể có nhiều vế với tầng khác nhau.

**Ràng buộc** là điều PostgreSQL kiểm khi nhận dữ liệu. `NOT NULL` chặn
thiếu giá trị; `CHECK` kiểm biểu thức trên một dòng; `UNIQUE` chặn trùng;
khóa ngoại buộc một tham chiếu có đích thật. Khóa ngoại nhiều cột còn giữ cả
tổ hợp, như phiên và bàn của một đơn. **Unique index có điều kiện** chỉ
áp tính duy nhất cho các dòng thỏa điều kiện của nó. Ví dụ thật là
`table_session_member_one_unpaid_session_key` trong
[migration lõi](../../../db/migrations/20260927120000_ban_hang_loi.up.sql),
ánh xạ sang **I-001** tại [lát bán hàng](../../product/2-db/02-luoc-do-ban-hang.md).
Không suy thêm luật ngoài owner từ tên chỉ mục.

**Ràng buộc hoãn kiểm** cho phép các phần liên quan chưa khớp nhau trong lúc
một giao dịch đang viết dở, nhưng phải khớp ở thời điểm kiểm cuối.
`DEFERRABLE INITIALLY DEFERRED` đặt mặc định đó ở `COMMIT`; nếu giao dịch gọi
`SET CONSTRAINTS ... IMMEDIATE` thì có thể yêu cầu kiểm sớm. Repo dùng khóa
ngoại hoãn cho chuỗi bản chụp thành phần trong
[migration menu](../../../db/migrations/20260927140000_menu_gia.up.sql).
Nó không có nghĩa mọi `CHECK` và mọi khóa ngoại đều được hoãn.

**Trigger** là logic database tự gọi khi xảy ra sự kiện như thêm hoặc sửa
dòng. Trigger thường kiểm ngay theo thời điểm khai báo; **constraint trigger**
có khai hoãn kiểm có thể kiểm ở cuối giao dịch. Trigger vết gọi hàm
`record_revision_capture()` trong
[migration người và vết](../../../db/migrations/20260928140000_nguoi_va_vet.up.sql);
thân hàm được siết sau đó bởi
[migration chế độ nghiêm](../../../db/migrations/20261010120000_vet_che_do_nghiem.up.sql).
Vì vậy cần đọc cả dãy migration, không chỉ file tạo bảng đầu tiên.

**Bản chụp giá** là các giá trị đã lưu cho một dòng đơn, cạnh tham chiếu về
menu. Trong schema, `order_line.unit_price_vnd`, `item_name` và `priced_at`
đi cùng các bảng con chụp thành phần và lựa chọn. Bản chụp giúp đọc dữ liệu
của lần đặt ấy dù danh mục đã đổi. Luật áp dụng, kể cả khi sửa dòng, thuộc
**I-009**, xem [bất biến](../../../quality/invariants.md) và
[ý định lát menu](../../product/2-db/03-luoc-do-menu-gia.md).

**Query đối chiếu** là truy vấn trả về tập dữ liệu đáng lẽ phải rỗng. Có dòng
trả về nghĩa là tìm thấy trường hợp cần xử lý. **Proof** trong repo là một
ca cố tình cài lỗi trên database kiểm để chứng minh query biết phát hiện;
không phải bằng chứng toán học rằng hệ thống hết lỗi. **Test từ chối** lại
thử đưa dữ liệu sai qua ràng buộc và mong PostgreSQL từ chối. Hai phép kiểm
bổ sung nhau: một cái kiểm cửa chặn, cái kia kiểm khả năng phát hiện khi cửa
chặn bị vượt qua. Cách ghép chúng ở
[bộ đối chiếu](../../product/2-db/09-doi-chieu-bat-bien.md).

**Migration** là một bước thay đổi schema có phiên bản. File `up` đi tới;
file `down` chứa đường lùi. **Khóa chặn đường lùi** kiểm dữ liệu đang được
chỗ cất đó giữ trước khi cho gỡ nó. **Dirty** là dấu công cụ migration báo
một lần chạy chưa kết thúc sạch; nó không tự mô tả schema thực tế còn ở đâu.
Nguồn của các nghĩa này trong repo là
[thứ tự migration](../../product/2-db/07-thu-tu-migration.md), không phải
một lời hứa rằng chạy `down` sẽ phục hồi dữ liệu đã mất.

## 3. Đi qua từng bước thiết kế

Mỗi mục sau có cùng bảy phần. Các sơ đồ ER mô tả hình schema tại nền commit
của bài, kể cả cột được thêm sau bước ban đầu. Chúng không giả vờ rằng tất
cả cột ấy đã xuất hiện ngay trong lần thiết kế đầu tiên.

Cách đọc ER: `PK` là khóa chính; `FK` đánh dấu cột tham gia khóa ngoại;
`UK` ở đây chỉ đánh dấu khóa duy nhất đơn cột không có điều kiện. Các khóa
ghép, unique index có điều kiện, cột sinh và ràng buộc hoãn phải đọc thêm ở
migration được dẫn. `||` là một, `o|` là không hoặc một, `o{` là không hoặc
nhiều. Nét đứt biểu diễn quan hệ không dùng khóa cha làm khóa chính của con.
Bảng được nhắc lại từ lát khác có thể chỉ hiện khóa và cột nhận diện.
Sơ đồ chỉ vẽ các quan hệ được chọn để học; một đường không thay thế toàn bộ
điều kiện của khóa ngoại ghép. Những cột sinh làm đích kiểm ngược có thể mang
nhãn `FK` dù không mang hậu tố `_id`.

### 3.1. Đầu vào pha 1: biến câu chuyện thành đề bài kiểm được

**Mục tiêu.** Xác định cần giữ thông tin gì và vế nào phải được bảo vệ, trước
khi chọn bảng để cất nó.

**Đầu vào.** Dữ kiện ở [shop-facts.md](../../../master_plan/shop-facts.md),
ranh giới ở [thiết kế hệ thống](../../product/1-system-design/01-ranh-gioi-he-thong.md)
và [kiến trúc](../../product/1-system-design/architecture.md).

**Đầu ra.** [Bất biến](../../../quality/invariants.md),
[yêu cầu dữ liệu](../../product/1-system-design/04-yeu-cau-du-lieu.md),
[tầng bảo vệ](../../product/1-system-design/03-bao-ve-invariant.md) và
[ngày bán](../../product/1-system-design/02-thoi-gian-ngay-ban.md) là những
file thật mà pha 2 phải đọc cùng nhau.

**Vì sao ở thứ tự này.** Tên bảng chưa thể trả lời liệu một thao tác cần
lưu một mốc hay hai mốc, hoặc ai chịu trách nhiệm khi hai người cùng sửa.
Những câu đó phải có nguồn trước khi schema chọn hình dạng.

**Ví dụ thật.** Đọc **YC-08** rồi lần sang test
[yc08_paper_backfill_two_moments.sql](../../../db/tests/yc08_paper_backfill_two_moments.sql).
Test giữ và đọc riêng dữ liệu về thời điểm nghiệp vụ và thời điểm nhập lại.
Luật của trường hợp này vẫn ở YC-08 và owner ngày bán, không ở bài học.

**Sai thì hỏng gì.** Nếu chỉ giữ một mốc, một câu hỏi lịch sử về sau có thể
không trả lời được dù mọi dòng đều có khóa chính hợp lệ.

**Câu hỏi tự kiểm.** Với mỗi trường bạn muốn thêm, bạn có chỉ được câu yêu
cầu cần đọc nó và trường hợp sai cần chặn không?

### 3.2. P2-01: thống nhất ranh giới và nghĩa của bằng chứng

**Mục tiêu.** Để mọi lát hiểu cùng một nghĩa khi nói đã bảo vệ một bất biến.

**Đầu vào.** Năm tầng của pha 1 và
[kế hoạch pha 2](../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md).

**Đầu ra.** **ADR-050** trong [sổ quyết định](../../decisions.md) quy định
pha 2 phải dựng và chứng minh gì cho từng tầng; bước này chưa dựng bảng.

**Vì sao ở thứ tự này.** Nếu chưa thống nhất cách chấm, một người sẽ coi
bình luận SQL là ràng buộc, người khác coi hai câu ghi chạy liền nhau là
một giao dịch. Cổng cuối pha không thể so hai cách hiểu ấy.

**Ví dụ thật.** Với **I-018**, test
[i018_revision_before_after.sql](../../../db/tests/i018_revision_before_after.sql)
đọc lại bản trước và bản sau, còn
[i018_strict_revision.sql](../../../db/tests/i018_strict_revision.sql)
thử trường hợp thiếu khai báo lý do. Đây là bằng chứng cụ thể theo
[ánh xạ người và vết](../../product/2-db/06-luoc-do-nguoi-va-vet.md).

**Sai thì hỏng gì.** Một vế được giao database giữ có thể chỉ được kiểm
trong ứng dụng mà tài liệu vẫn tự nhận đã xong.

**Câu hỏi tự kiểm.** Bằng chứng của bạn cho thấy database từ chối, giao dịch
hủy trọn, hay chỉ cho thấy code có một câu `if`? Đó có đúng tầng được giao không?

### 3.3. P2-02: làm cổng hiểu đúng ranh giới pha 2

**Mục tiêu.** Cho phép pha 2 viết SQL và phát hiện nội dung thuộc pha sau
lọt vào tài liệu thiết kế database.

**Đầu vào.** Ranh giới vừa chốt ở P2-01 và bộ kiểm ranh giới đã có.

**Đầu ra.** [check-phase-boundary.sh](../../../scripts/check-phase-boundary.sh)
và [test của cổng](../../../scripts/check-phase-boundary.test.sh).

**Vì sao ở thứ tự này.** Cổng cần hiểu vùng tài liệu mới trước khi nhiều
lát cùng viết vào đó. Theo bảng kế hoạch, bước này cần P2-01; nó không phải
một lát tạo bảng hay một phụ thuộc trực tiếp của P2-03.

**Ví dụ thật.** Bộ test cổng có các ca cho vùng pha 2; người học có thể đối
chiếu chúng với mục P2-02 trong
[kế hoạch](../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md), nơi
phân biệt việc nhận SQL với việc từ chối nội dung hợp đồng của pha sau.

**Sai thì hỏng gì.** Cổng có thể báo đỏ với SQL hợp lệ, hoặc để một thiết kế
API chưa được quyết đi qua dưới danh nghĩa thiết kế database.

**Câu hỏi tự kiểm.** Bạn đã thấy một mẫu sai làm cổng đỏ và một mẫu SQL hợp
lệ đi qua chưa, hay mới thấy bộ lọc in rỗng?

### 3.4. P2-03: chọn từ vựng dữ liệu chung

**Mục tiêu.** Để các lát dùng cùng cách biểu diễn tiền, thời gian, khóa,
trạng thái, văn bản và dấu lịch sử.

**Đầu vào.** Yêu cầu pha 1, owner ngày bán và ranh giới P2-01.

**Đầu ra.** [01-quy-uoc-du-lieu.md](../../product/2-db/01-quy-uoc-du-lieu.md),
với các mã `QD` và phép kiểm đi kèm từng quy ước.

**Vì sao ở thứ tự này.** Cần thống nhất ý nghĩa của `_vnd`, `_at`, `sale_date`
trước khi các lát chọn cột. Bước này nói ý nghĩa dữ liệu; P2-12 tiếp tục
ánh xạ sang kiểu và công cụ cụ thể.

**Ví dụ thật.** **QD-20** và **QD-22** được thấy ở
[migration menu](../../../db/migrations/20260927140000_menu_gia.up.sql):
`unit_price_vnd` dùng `bigint`, còn `line_total_vnd` là cột sinh từ giá và
số lượng. Cơ chế này không mở thêm một ô thành tiền để ứng dụng ghi tay.

**Sai thì hỏng gì.** Hai nơi dùng đơn vị tiền khác nhau hoặc giữ hai bản
thành tiền có thể tạo ra kết quả khác nhau mà phép cộng vẫn chạy được.

**Câu hỏi tự kiểm.** Mỗi lựa chọn kiểu dữ liệu của bạn có mã quy ước và
phép kiểm tương ứng, hay chỉ là thói quen từ bài tập trước?

### 3.5. P2-12: chọn DBMS rồi mới viết ràng buộc

**Mục tiêu.** Có nền chạy thật, cách đặt tên migration và bộ kiểm dùng chung.

**Đầu vào.** Quy ước dữ liệu của P2-03 và yêu cầu kỹ thuật của các lát.

**Đầu ra.** [10-quy-uoc-code.md](../../product/2-db/10-quy-uoc-code.md),
đặc biệt **QC-01**, **QC-04**, **QC-05**, **QC-07**, **QC-10**;
**ADR-055** ở [sổ quyết định](../../decisions.md) ghi lựa chọn PostgreSQL 17.
Cách dựng database kiểm thuộc header
[db-check.sh](../../../scripts/db-check.sh).

**Vì sao ở thứ tự này.** Theo **ADR-053**, cần biết DBMS và phiên bản trước
khi hứa một ràng buộc có thể chạy. Repo chọn PostgreSQL 17 trong ADR-055 vì
những cơ chế cần cho thiết kế: unique index có điều kiện, DDL trong giao
dịch và kiểu mốc `timestamptz`. Đây là quyết định của repo, không phải nhận
định phiên bản nào mới nhất hôm nay.

**Ví dụ thật.** Chỉ mục `table_session_member_one_unpaid_session_key` trong
[migration lõi](../../../db/migrations/20260927120000_ban_hang_loi.up.sql)
dùng `WHERE NOT session_closed`. Hình đó phải được thử trên đúng DBMS đã chọn.

**Sai thì hỏng gì.** Một sơ đồ hợp lý có thể không thi hành được bằng cú
pháp và tính năng của hệ quản trị thực tế; lúc đó cả bằng chứng từ chối cũng sai.

**Câu hỏi tự kiểm.** Bạn biết lệnh nào in phiên bản đang chạy và lệnh nào
thử migration trên database riêng, hay mới biết tên Docker image?

### 3.6. P2-04: dựng bán hàng lõi

**Mục tiêu.** Tách các đối tượng có lịch sử riêng: bàn vật lý, phiên bàn,
lượt gọi và dòng món.

**Đầu vào.** P2-03, P2-12 và các mã được ánh xạ trong lát; lời luật như
**I-001**, **I-002**, **I-016**, **I-017** đọc tại
[bất biến](../../../quality/invariants.md).

**Đầu ra.** [02-luoc-do-ban-hang.md](../../product/2-db/02-luoc-do-ban-hang.md)
và [migration lõi](../../../db/migrations/20260927120000_ban_hang_loi.up.sql).
Các cột liên hệ, dấu lần gửi và QR được thêm bằng migration sau, thấy trên S7.

**Vì sao ở thứ tự này.** Đường tiền và sản xuất cần một đối tượng đơn ổn định
để tham chiếu. Bảng quan hệ phiên với bàn xuất hiện trước các phép đọc ngang lát.

**Ví dụ thật.** `sales_order_session_table_fkey` trỏ cả cặp phiên và bàn
vào `table_session_member`; test
[i002_table_order_belongs_to_session.sql](../../../db/tests/i002_table_order_belongs_to_session.sql)
thử liên kết sai. Ý nghĩa nghiệp vụ của phép chặn nằm ở I-002 và lát nguồn.

**Sai thì hỏng gì.** Nếu chỉ có hai khóa ngoại rời, phiên tồn tại và bàn tồn
tại chưa chứng minh chúng thuộc cùng một cặp hợp lệ.

**Câu hỏi tự kiểm.** Một bàn vật lý xuất hiện trong lịch sử nhiều phiên thì
bảng nào giữ mỗi lần xuất hiện, và cặp nào nối một đơn vào đúng lần ấy?

#### S3a — ER bán hàng lõi tại nền bài

```mermaid
erDiagram
    dining_table {
        bigint id PK
        text label UK
        timestamptz created_at
    }
    table_session {
        bigint id PK
        text status
        boolean is_closed
        timestamptz created_at
        bigint id_if_closed FK, UK
    }
    table_session_member {
        bigint id PK
        bigint table_session_id FK
        bigint dining_table_id FK
        boolean session_closed FK
        timestamptz cleaned_at
        timestamptz created_at
        bigint person_id FK
    }
    qr_code {
        bigint id PK
        bigint dining_table_id FK
        text code UK
        timestamptz issued_at
        timestamptz replaced_at
        timestamptz created_at
        bigint person_id FK
    }
    sales_order {
        bigint id PK
        text channel_code
        text status
        bigint table_session_id FK
        bigint dining_table_id FK
        timestamptz created_at
        text handover_code
        boolean is_door_delivery
        text customer_phone
        text delivery_address
        timestamptz customer_needed_at
        text customer_name
        text contact_note
        text submission_code UK
        bigint qr_code_id FK
        bigint id_if_standalone UK
        bigint id_if_completed_standalone FK
        bigint id_if_approved UK
        bigint id_if_cancelled UK
        bigint customer_account_id FK
    }
    order_line {
        bigint id PK, FK
        bigint sales_order_id FK
        integer quantity
        boolean is_takeaway FK
        timestamptz created_at
        bigint menu_item_id FK
        text item_name
        bigint unit_price_vnd
        bigint line_total_vnd
        timestamptz priced_at
        integer component_count FK
        bigint menu_combo_id FK
        bigint parent_order_line_id FK
        boolean is_combo_line
        boolean parent_is_combo_line FK
    }
    person {
        bigint id PK
        text display_name
    }
    menu_item {
        bigint id PK
        text name UK
    }
    menu_combo {
        bigint id PK
        text name
    }
    customer_account {
        bigint id PK
        text display_name
    }
    table_session ||..o{ table_session_member : "table_session_id và session_closed"
    dining_table ||..o{ table_session_member : "dining_table_id"
    person o|..o{ table_session_member : "person_id"
    table_session_member o|..o{ sales_order : "table_session_id và dining_table_id"
    qr_code o|..o{ sales_order : "qr_code_id và dining_table_id"
    customer_account o|..o{ sales_order : "customer_account_id"
    sales_order ||..o{ order_line : "sales_order_id"
    menu_item o|..o{ order_line : "menu_item_id"
    menu_combo o|..o{ order_line : "menu_combo_id"
    order_line o|..o{ order_line : "parent_order_line_id và sales_order_id và parent_is_combo_line và is_takeaway"
    dining_table ||..o{ qr_code : "dining_table_id"
    person ||..o{ qr_code : "person_id"
```

#### S6a — Vòng đời của table_session.status

Có hai nguồn, và bạn nên tách chúng ra khi đọc. **Tập giá trị** của cột lấy
từ `table_session_status_check` trong
[migration lõi](../../../db/migrations/20260927120000_ban_hang_loi.up.sql).
**Các mũi tên chuyển** lấy từ bảng chuyển tiếp đóng ở
[vòng đời nghiệp vụ §5.3](../../product/0-ba/ban-hang/05-vong-doi.md). Bất biến
**I-016** trỏ tới bảng ấy. Việc ghép mã tiếng Anh với tên tiếng Việt nằm ở
[lát bán hàng §4](../../product/2-db/02-luoc-do-ban-hang.md). `CHECK` chỉ chặn
một giá trị lạ. Nó **không** biết cặp chuyển nào hợp lệ, nên đừng coi thứ tự
các chữ trong `CHECK` là một luồng. Hai trạng thái của **cái bàn** (*Bàn cần
dọn*, *Trống*) không có mã trong cột này. Chúng được đọc ra từ chi tiết
(**I-003**), nên sơ đồ không vẽ chúng.

```mermaid
stateDiagram-v2
    [*] --> open : lượt gọi đầu tiên ở bàn trống
    open --> serving : đơn đầu tiên được xác nhận, việc xuống bếp
    serving --> awaiting_payment : quầy tính tổng cả phiên, ra hoá đơn
    awaiting_payment --> serving : khách gọi thêm
    awaiting_payment --> closed : đã nhận tiền hoặc cho nợ, quầy đóng phiên
    closed --> [*]
    note right of closed
        Ca từ chối: xem 05-vong-doi.md mục 5.6
        Lời luật I-016 ở quality/invariants.md
        is_closed là cột sinh từ status
    end note
    note left of open
        Mã open serving awaiting_payment closed
        Tập mã từ table_session_status_check
        Mũi tên từ 05-vong-doi.md mục 5.3
    end note
```

Câu hỏi tự kiểm: ghép thêm một bàn trống vào phiên đang `serving` thì
`table_session.status` đổi thành gì? Gợi ý: đọc dòng *ghép* của §5.3, rồi tìm
xem dòng ấy ghi vào bảng nào (`table_session_member`).

#### S6b — Vòng đời của sales_order.status

Cùng cách đọc ấy áp cho `sales_order_status_check`: tập mã lấy từ migration,
còn mũi tên lấy từ [vòng đời nghiệp vụ §5.2](../../product/0-ba/ban-hang/05-vong-doi.md).
Test [i016_status_outside_lifecycle.sql](../../../db/tests/i016_status_outside_lifecycle.sql)
cho thấy database từ chối một mã **ngoài tập**. Với chuyển tiếp **ngoài bảng**,
đọc lời luật **I-016** ở [bất biến](../../../quality/invariants.md), rồi tra
tầng bảo vệ trong [thiết kế hệ thống §3](../../product/1-system-design/03-bao-ve-invariant.md).

```mermaid
stateDiagram-v2
    [*] --> new : khách gửi, hoặc quầy nhập xong
    new --> pending_confirmation : kênh phải duyệt
    new --> confirmed : kênh không phải duyệt
    pending_confirmation --> confirmed : duyệt đơn
    pending_confirmation --> cancelled : từ chối đơn
    confirmed --> in_progress : nổ đơn thành việc của từng trạm
    confirmed --> cancelled : quầy huỷ
    in_progress --> completed : mọi việc trạm đã tới tay khách
    in_progress --> delivering : đơn giao tận nơi rời quán
    in_progress --> cancelled : quầy huỷ
    delivering --> completed : giao xong và thu tiền
    completed --> cancelled : quầy huỷ đơn đã xong
    completed --> [*]
    cancelled --> [*]
    note right of pending_confirmation
        Kênh nào phải duyệt là dữ kiện quán
        Xem shop-facts.md mục 6.2, bài này không chép
    end note
    note left of new
        Tập mã từ sales_order_status_check
        Mũi tên từ 05-vong-doi.md mục 5.2
    end note
```

Câu hỏi tự kiểm: vì sao có mũi tên `completed → cancelled` mà không có
`cancelled → confirmed`? Gợi ý: đọc phần *Why* của **I-016** trong
[quality/invariants.md](../../../quality/invariants.md) và xem lịch sử bảng
§5.2 đã thêm dòng nào, khi nào.

### 3.7. P2-05: tách menu hiện hành khỏi bản chụp trên đơn

**Mục tiêu.** Biểu diễn danh mục, cấu tạo món, nhóm lựa chọn và dữ liệu chụp
lại cho mỗi dòng đơn, với nguồn của luật giá ở **I-009**, **I-010**, **I-011**,
**I-013**, xem [bất biến](../../../quality/invariants.md).

**Đầu vào.** P2-03 và P2-12 theo kế hoạch; cấu trúc menu được đọc từ owner
dữ kiện. Khi thi công migration, file menu còn sửa `order_line` đã được
migration lõi tạo trước; đó là phụ thuộc vật lý, không sửa bảng kế hoạch S1.

**Đầu ra.** [03-luoc-do-menu-gia.md](../../product/2-db/03-luoc-do-menu-gia.md)
và [migration menu](../../../db/migrations/20260927140000_menu_gia.up.sql).

**Vì sao ở thứ tự này.** Chọn cách chụp trước khi viết bộ đối chiếu tiền,
nếu không phép đọc lịch sử có thể vô tình lấy dữ liệu danh mục hôm nay.

**Ví dụ thật.** Test
[i009_snapshot_survives_menu_change.sql](../../../db/tests/i009_snapshot_survives_menu_change.sql)
đổi menu rồi đọc lại dòng cũ. `order_line_last_component_fkey` cùng hai
khóa ngoại hoãn trên `order_line_component` kiểm chuỗi bản chụp ở cuối
giao dịch. Bài không chép giá menu hay công thức giá của owner.

**Sai thì hỏng gì.** Tham chiếu còn nguyên mà giá hoặc tên đọc ra đã đổi
không phải là một bản chụp. Chỉ lưu tổng cũng không đủ để đọc lại các thành phần.

**Câu hỏi tự kiểm.** Sau khi menu đổi, trường nào của một dòng cũ được đọc
trực tiếp từ bản chụp, và khóa nào phát hiện thiếu một thành phần?

#### S3b — ER menu, lựa chọn và bản chụp

```mermaid
erDiagram
    menu_item {
        bigint id PK
        text name UK
        timestamptz discontinued_at
        timestamptz created_at
        text image_code
    }
    menu_component {
        bigint id PK
        text name UK
        bigint base_price_vnd
        boolean takes_filling
        timestamptz created_at
    }
    menu_item_component {
        bigint id PK
        bigint menu_item_id FK
        bigint menu_component_id FK
        integer quantity
        timestamptz created_at
    }
    option_group {
        bigint id PK
        text name UK
        timestamptz created_at
    }
    menu_option {
        bigint id PK
        bigint option_group_id FK
        text name
        bigint surcharge_vnd
        timestamptz created_at
        boolean is_default
        timestamptz hidden_at
        bigint hidden_by_person_id FK
    }
    menu_item_option_group {
        bigint id PK
        bigint menu_item_id FK
        bigint option_group_id FK
        timestamptz created_at
    }
    option_group_prerequisite {
        bigint id PK
        bigint option_group_id FK
        bigint menu_option_id FK
        timestamptz created_at
    }
    order_line_component {
        bigint id PK
        bigint order_line_id FK
        integer position
        integer line_component_count FK
        integer previous_position FK
        bigint menu_component_id FK
        text component_name
        integer quantity
        boolean takes_filling
        bigint base_price_vnd
        timestamptz created_at
    }
    order_line_option {
        bigint id PK
        bigint order_line_id FK
        bigint menu_option_id FK
        text option_group_name
        text option_name
        bigint surcharge_vnd
        timestamptz created_at
    }
    order_line {
        bigint id PK, FK
    }
    person {
        bigint id PK
        text display_name
    }
    menu_item ||..o{ menu_item_component : "menu_item_id"
    menu_component ||..o{ menu_item_component : "menu_component_id"
    option_group ||..o{ menu_option : "option_group_id"
    person o|..o{ menu_option : "hidden_by_person_id"
    menu_item ||..o{ menu_item_option_group : "menu_item_id"
    option_group ||..o{ menu_item_option_group : "option_group_id"
    option_group ||..o{ option_group_prerequisite : "option_group_id"
    menu_option ||..o{ option_group_prerequisite : "menu_option_id"
    order_line ||..o{ order_line_component : "order_line_id và line_component_count"
    menu_component ||..o{ order_line_component : "menu_component_id"
    order_line_component o|..o{ order_line_component : "order_line_id và previous_position"
    order_line ||..o{ order_line_option : "order_line_id"
    menu_option ||..o{ order_line_option : "menu_option_id"
```

#### S5 — Một giao dịch tạo đơn, dòng món và bản chụp

Đây là thứ tự SQL rút từ
[migration menu](../../../db/migrations/20260927140000_menu_gia.up.sql),
[test bản chụp](../../../db/tests/i009_snapshot_survives_menu_change.sql)
và cách diễn đơn trong [scenario QR](../../../db/scenario/s1_qr_tai_ban.sql).
Các dữ liệu bắt buộc khác của đơn đã được chuẩn bị hợp lệ. Chọn dòng món
thường để học chuỗi bản chụp; đây không phải toàn bộ cửa ghi của backend và
không phải đoạn SQL để dán chạy trên database thật.

```mermaid
sequenceDiagram
    participant W as Cửa ghi trong ứng dụng
    participant D as PostgreSQL
    participant K as Bộ kiểm ràng buộc của giao dịch
    W->>D: BEGIN
    W->>D: Khai shop.actor_person_id và shop.revision_reason khi đường ghi cần
    W->>D: INSERT INTO sales_order và nhận id
    D->>K: Kiểm NOT NULL, CHECK và khóa ngoại không hoãn
    W->>D: INSERT INTO order_line với component_count và giá đã chụp
    D->>K: Xếp order_line_last_component_fkey để kiểm cuối giao dịch
    loop Từng vị trí của bản chụp thành phần
        W->>D: INSERT INTO order_line_component
        D->>K: Xếp order_line_component_line_fkey và order_line_component_previous_position_fkey
    end
    opt Có lựa chọn trên dòng món
        W->>D: INSERT INTO order_line_option với tên và phụ thu đã chụp
    end
    Note over D,K: DEFERRABLE INITIALLY DEFERRED được kiểm khi COMMIT nếu chưa yêu cầu kiểm sớm
    Note over D,K: db/migrations/20260927140000_menu_gia.up.sql
    alt Đã ghi đủ chuỗi và mọi ràng buộc đều hợp lệ
        W->>D: COMMIT
        D->>K: Kiểm các khóa ngoại hoãn
        K-->>D: Hợp lệ
        D-->>W: Giao dịch được ghi nhận
    else Thiếu vị trí cuối hoặc đứt chuỗi thành phần
        W->>D: COMMIT
        D->>K: Kiểm các khóa ngoại hoãn
        K-->>D: Vi phạm khóa ngoại
        D-->>W: COMMIT thất bại và giao dịch bị hủy
        W->>D: ROLLBACK để kết thúc xử lý lỗi nếu giao dịch còn mở
        Note over W,D: Không giữ lại nửa đơn đã ghi trong giao dịch lỗi
    end
```

Một lỗi `CHECK` có thể xảy ra ngay ở `INSERT`, khi đó ứng dụng đi thẳng tới
nhánh hủy giao dịch. Ba khóa hoãn trong hình chỉ giải quyết việc các phần
của bản chụp phải cùng có mặt ở cuối, không thay mọi kiểm tra khác.

### 3.8. P2-06: dựng đường tiền và mốc tính tiền

**Mục tiêu.** Có chỗ đọc riêng hóa đơn, các lần thu, hoàn và dùng trả trước,
với ý nghĩa nghiệp vụ tra **I-005**, **I-014**, **I-015**, **I-021** ở
[bất biến](../../../quality/invariants.md).

**Đầu vào.** P2-03, P2-04, P2-12 và
[owner ngày bán](../../product/1-system-design/02-thoi-gian-ngay-ban.md).

**Đầu ra.** [04-luoc-do-duong-tien.md](../../product/2-db/04-luoc-do-duong-tien.md)
và [migration đường tiền](../../../db/migrations/20260928120000_duong_tien.up.sql).
Nhóm đếm két và mở lại ngày ở ER dưới là phần bổ sung được ghi trong
[thứ tự migration](../../product/2-db/07-thu-tu-migration.md).

**Vì sao ở thứ tự này.** Hóa đơn cần tham chiếu đơn vị đã được lát lõi dựng.
Sau khi có chỗ cất từng khoản, phép đối chiếu mới có dữ liệu để cộng và so.

**Ví dụ thật.** Test
[i014_one_unit_and_prepayment.sql](../../../db/tests/i014_one_unit_and_prepayment.sql)
đi qua các liên kết giữa `bill`, `prepayment` và `prepayment_use`.
Các mốc `booked_at`, `sale_date`, `created_at` đọc được riêng trong migration.

**Sai thì hỏng gì.** Gộp các loại dòng thành một cột tổng khó truy ngược có
thể khiến cùng một khoản đi qua hai phép cộng, hoặc mất nguồn của một lần hoàn.

**Câu hỏi tự kiểm.** Từ một `refund`, bạn lần được về đâu, và mốc nào là
mốc tính tiền của chính lần đó theo owner ngày bán?

#### S3c — ER đường tiền

```mermaid
erDiagram
    bill {
        bigint id PK
        bigint table_session_id FK, UK
        bigint sales_order_id FK, UK
        bigint due_vnd
        bigint cash_vnd
        bigint transfer_vnd
        bigint prepaid_cash_vnd
        bigint prepaid_transfer_vnd
        bigint debt_vnd
        text debtor_name
        bigint id_if_prepaid FK
        timestamptz booked_at
        date sale_date FK
        timestamptz created_at
        bigint person_id FK
        bigint paper_ledger_id FK
        integer paper_entry_count FK
        integer paper_position
        text debt_note
        bigint discount_vnd
        text discount_customer_name
    }
    debt_collection {
        bigint id PK
        bigint bill_id FK
        bigint debt_vnd FK
        bigint cash_vnd
        bigint transfer_vnd
        timestamptz booked_at
        date sale_date
        timestamptz created_at
        bigint person_id FK
        bigint remaining_before_vnd FK
        bigint remaining_vnd
    }
    prepayment {
        bigint id PK
        bigint sales_order_id FK, UK
        bigint cash_vnd
        bigint transfer_vnd
        timestamptz booked_at
        date sale_date
        timestamptz created_at
        bigint person_id FK
    }
    prepayment_use {
        bigint id PK
        bigint prepayment_id FK
        bigint sales_order_id FK
        integer use_no
        bigint cash_before_vnd FK
        bigint transfer_before_vnd FK
        bigint take_cash_vnd FK
        bigint take_transfer_vnd FK
        bigint cash_after_vnd
        bigint transfer_after_vnd
        bigint take_vnd FK
        bigint first_prepayment_id FK
        integer previous_use_no FK
        bigint bill_id FK, UK
        bigint refund_id FK, UK
        timestamptz created_at
    }
    refund {
        bigint id PK
        bigint bill_id FK
        bigint prepayment_id FK
        bigint amount_vnd
        text method_code
        text source_method_code
        text reason
        bigint id_if_prepayment_return FK
        timestamptz booked_at
        date sale_date
        timestamptz created_at
        bigint person_id FK
    }
    table_session {
        bigint id PK
        text status
    }
    sales_order {
        bigint id PK
        text status
    }
    person {
        bigint id PK
        text display_name
    }
    paper_ledger {
        bigint id PK
        date sale_date UK
    }
    table_session o|..o| bill : "table_session_id"
    sales_order o|..o| bill : "sales_order_id"
    prepayment_use o|..o{ bill : "id_if_prepaid"
    person ||..o{ bill : "person_id"
    paper_ledger o|..o{ bill : "paper_ledger_id và sale_date và paper_entry_count"
    bill ||..o{ debt_collection : "bill_id và debt_vnd"
    person ||..o{ debt_collection : "person_id"
    debt_collection o|..o| debt_collection : "bill_id và remaining_before_vnd"
    sales_order ||..o| prepayment : "sales_order_id"
    person ||..o{ prepayment : "person_id"
    bill o|..o{ refund : "bill_id"
    prepayment o|..o{ refund : "prepayment_id"
    prepayment_use ||..o{ refund : "id_if_prepayment_return"
    person ||..o{ refund : "person_id"
    prepayment ||..o{ prepayment_use : "prepayment_id và sales_order_id"
    prepayment o|..o{ prepayment_use : "first_prepayment_id và sales_order_id và cash_before_vnd và transfer_before_vnd"
    prepayment_use o|..o{ prepayment_use : "prepayment_id và previous_use_no và cash_before_vnd và transfer_before_vnd"
    bill o|..o| prepayment_use : "bill_id và sales_order_id và take_cash_vnd và take_transfer_vnd"
    refund o|..o| prepayment_use : "refund_id và prepayment_id và take_vnd"
```

#### S3d — ER tiền đầu ngày, số đếm và dấu đối soát

```mermaid
erDiagram
    opening_float {
        bigint id PK
        date sale_date UK
        timestamptz created_at
        bigint person_id FK
    }
    opening_float_line {
        bigint id PK
        bigint opening_float_id FK
        bigint denomination_vnd
        bigint amount_vnd
        timestamptz created_at
    }
    cash_count {
        bigint id PK
        date sale_date UK
        bigint person_id FK
        timestamptz created_at
    }
    cash_count_line {
        bigint id PK
        bigint cash_count_id FK
        bigint denomination_vnd
        bigint amount_vnd
        timestamptz created_at
    }
    reconciled_day {
        bigint id PK
        date sale_date FK
        bigint person_id FK
        timestamptz created_at
        bigint gap_vnd
        text gap_explanation
        bigint previous_reconciled_day_id FK, UK
    }
    reconciled_day_reopening {
        bigint id PK
        bigint reconciled_day_id FK, UK
        date sale_date FK
        text reason
        bigint person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ opening_float : "person_id"
    opening_float ||..o{ opening_float_line : "opening_float_id"
    person ||..o{ cash_count : "person_id"
    cash_count ||..o{ cash_count_line : "cash_count_id"
    cash_count ||..o{ reconciled_day : "sale_date"
    opening_float ||..o{ reconciled_day : "sale_date"
    person ||..o{ reconciled_day : "person_id"
    reconciled_day_reopening o|..o| reconciled_day : "previous_reconciled_day_id và sale_date"
    reconciled_day ||..o| reconciled_day_reopening : "reconciled_day_id và sale_date"
    person ||..o{ reconciled_day_reopening : "person_id"
```

Các đường nối theo `sale_date` trong S3d là khóa ngoại thật theo ngày,
không phải phép so tên cột bằng mắt. `reconciled_day_reopening` là bảng
riêng, nên không nên tự thêm trạng thái tưởng tượng vào `reconciled_day`.

### 3.9. P2-07: từ nhu cầu món tới việc trạm và mẻ

**Mục tiêu.** Đọc được phần việc của đơn và phần làm trong một mẻ theo ánh
xạ **YC-06**, **YC-07**, **I-019**, **I-020** tại
[yêu cầu pha 1](../../product/1-system-design/04-yeu-cau-du-lieu.md) và
[bất biến](../../../quality/invariants.md).

**Đầu vào.** P2-03, P2-04, P2-12; bảng kế hoạch còn chỉ rõ những chỗ chưa
được tự điền về thao tác phục vụ. Migration dùng cả bản chụp của lát menu.

**Đầu ra.** [05-luoc-do-san-xuat.md](../../product/2-db/05-luoc-do-san-xuat.md)
và [migration sản xuất](../../../db/migrations/20260928130000_san_xuat_theo_me.up.sql).

**Vì sao ở thứ tự này.** Muốn biết mẻ đã phân về đâu phải có đích là việc
trạm của một đơn, và muốn dựng việc phải biết các thành phần đã chụp.

**Ví dụ thật.** `production_batch_item` giữ cả `made_for_station_job_id`
và `station_job_id`; test
[i019_demand_splits_back_to_tables.sql](../../../db/tests/i019_demand_splits_back_to_tables.sql)
đọc ngược về nguồn. Tên và ý nghĩa các liên kết được giải thích trong lát,
không suy rằng một mẻ chỉ thuộc một đơn.

**Sai thì hỏng gì.** Một con số tổng đã làm có thể đúng mà không còn tách
được phần của từng đơn. Một quan hệ một-một bịa thêm giữa mẻ và đơn sẽ mất thông tin.

**Câu hỏi tự kiểm.** Khi một phần của mẻ đổi nơi nhận, cột nào giữ nguồn
ban đầu, cột nào giữ nơi nhận hiện tại, và bảng nào giữ lần chuyển?

#### S3e — ER sản xuất theo mẻ

```mermaid
erDiagram
    menu_component_station {
        bigint id PK
        bigint menu_component_id FK
        text station_code
        timestamptz created_at
    }
    station_job {
        bigint id PK
        bigint sales_order_id FK
        bigint order_line_id FK
        bigint order_line_component_id FK
        text station_code
        integer line_quantity FK
        integer component_quantity FK
        integer unit_limit
        integer position
        text status
        bigint id_if_made_or_served FK, UK
        timestamptz created_at
    }
    production_batch {
        bigint id PK
        timestamptz made_at
        timestamptz rolled_back_at
        boolean is_rolled_back
        timestamptz created_at
        bigint made_by_person_id FK
        bigint rolled_back_by_person_id FK
    }
    production_batch_item {
        bigint id PK, FK
        bigint production_batch_id FK
        bigint made_for_station_job_id FK
        bigint station_job_id FK
        boolean batch_rolled_back FK
        bigint live_station_job_id FK, UK
        bigint transferred_station_job_id FK
        timestamptz created_at
    }
    station_job_transfer {
        bigint id PK
        bigint production_batch_item_id FK
        bigint from_station_job_id FK
        bigint to_station_job_id FK
        timestamptz transferred_at
        timestamptz created_at
        bigint person_id FK
    }
    wrong_make_note {
        bigint id PK
        bigint station_job_id FK
        bigint sales_order_id FK
        bigint live_station_job_id FK, UK
        text note
        bigint person_id FK
        timestamptz created_at
        timestamptz cancelled_at
        bigint cancelled_by_person_id FK
    }
    menu_component {
        bigint id PK
        text name UK
    }
    sales_order {
        bigint id PK
        text status
    }
    order_line {
        bigint id PK, FK
    }
    order_line_component {
        bigint id PK
    }
    person {
        bigint id PK
        text display_name
    }
    menu_component ||..o{ menu_component_station : "menu_component_id"
    sales_order ||..o{ station_job : "sales_order_id"
    order_line o|..o{ station_job : "order_line_id và sales_order_id và line_quantity"
    order_line_component o|..o{ station_job : "order_line_component_id và order_line_id và component_quantity"
    production_batch_item o|..o| station_job : "id_if_made_or_served"
    person ||..o{ production_batch : "made_by_person_id"
    person o|..o{ production_batch : "rolled_back_by_person_id"
    production_batch ||..o{ production_batch_item : "production_batch_id và batch_rolled_back"
    station_job ||..o{ production_batch_item : "made_for_station_job_id"
    station_job ||..o{ production_batch_item : "station_job_id"
    station_job_transfer o|..o| production_batch_item : "id và transferred_station_job_id"
    station_job o|..o| production_batch_item : "live_station_job_id"
    production_batch_item ||..o{ station_job_transfer : "production_batch_item_id"
    station_job ||..o{ station_job_transfer : "from_station_job_id"
    station_job ||..o{ station_job_transfer : "to_station_job_id"
    person ||..o{ station_job_transfer : "person_id"
    station_job ||..o{ wrong_make_note : "station_job_id và sales_order_id"
    sales_order ||..o{ wrong_make_note : "sales_order_id"
    person ||..o{ wrong_make_note : "person_id"
    person o|..o{ wrong_make_note : "cancelled_by_person_id"
    station_job o|..o| wrong_make_note : "live_station_job_id"
```

`wrong_make_note` và miền trạng thái mở rộng của `station_job` là bổ sung
sau lát đầu tiên. Nguồn là
[migration ghi chú](../../../db/migrations/20261001130000_banh_lam_sai.up.sql)
và [migration trạng thái việc](../../../db/migrations/20261022120000_huy_viec_khi_dong_phien.up.sql).
Không dùng phần ER này để tự suy các mũi tên chuyển trạng thái.

### 3.10. P2-08: nối người, thời điểm và vết sửa

**Mục tiêu.** Để dữ liệu đọc lại được cùng người và lịch sử thay đổi, theo
**I-012**, **I-018** ở [bất biến](../../../quality/invariants.md).

**Đầu vào.** P2-03, P2-06, P2-12 và các yêu cầu về người, trực quầy, nhập bù
của pha 1. Khi thi công, migration còn gắn người vào bảng QR và sản xuất đã có.

**Đầu ra.** [06-luoc-do-nguoi-va-vet.md](../../product/2-db/06-luoc-do-nguoi-va-vet.md)
và [migration người và vết](../../../db/migrations/20260928140000_nguoi_va_vet.up.sql).

**Vì sao ở thứ tự này.** Cần biết những thao tác nào được ghi ở các lát
trước để gắn dấu người và trigger vết vào đúng nơi. Các lát admin sau đó
có thể dùng lại `person` và cơ chế vết, thay vì dựng danh sách người thứ hai.

**Ví dụ thật.** `record_revision.target_table_code` và `target_row` chỉ đối
tượng của vết nhưng không có khóa ngoại về dòng gốc. Lý do và phép thử vết
sống độc lập có ở
[i018_revision_before_after.sql](../../../db/tests/i018_revision_before_after.sql).
Đừng nhầm `target_row` với một khóa ngoại bị quên khai.

**Sai thì hỏng gì.** Vết chỉ có nội dung sau sửa sẽ không dựng lại được
nội dung trước. Vết nằm ngoài giao dịch có thể ghi rằng đã sửa dù lần sửa
thực tế bị hủy.

**Câu hỏi tự kiểm.** Khi hủy giao dịch, lần cập nhật và vết của nó có cùng
biến mất không? Truy vấn đối chiếu thấy được những loại thiếu vết nào?

#### S3f — ER người, trực quầy và vết

```mermaid
erDiagram
    person {
        bigint id PK
        text display_name
        boolean is_owner
        timestamptz created_at
    }
    counter_duty {
        bigint id PK
        bigint person_id FK
        timestamptz started_at
        timestamptz ended_at
        timestamptz created_at
    }
    paper_ledger {
        bigint id PK
        date sale_date UK
        integer entry_count
        bigint person_id FK
        timestamptz declared_at
        timestamptz created_at
    }
    record_revision {
        bigint id PK
        text target_table_code
        bigint target_row
        jsonb before_image
        jsonb after_image
        text reason
        bigint person_id FK
        timestamptz revised_at
        timestamptz created_at
    }
    bill {
        bigint id PK
        date sale_date FK
    }
    person ||..o{ counter_duty : "person_id"
    person ||..o{ paper_ledger : "person_id"
    person o|..o{ record_revision : "person_id"
```

#### S2 — I-018 qua các lớp giữ và kiểm

Lời luật ở [I-018](../../../quality/invariants.md); tầng ở
[bảo vệ invariant §3](../../product/1-system-design/03-bao-ve-invariant.md).
Chọn vế vết cập nhật để thấy cả `CHECK`, trigger, test và proof trong một
chuỗi. Không bắt một bất biến phải có mọi loại ràng buộc: ví dụ này dùng
`CHECK` và khóa ngoại, không bịa thêm unique index.

```mermaid
flowchart TB
    rule["I-018<br/>quality/invariants.md"]
    layer["Tầng và tập đối chiếu<br/>docs/product/1-system-design/03-bao-ve-invariant.md"]
    shape["CHECK record_revision_reason_not_blank_check<br/>Khóa ngoại record_revision_person_fkey<br/>db/migrations/20260928140000_nguoi_va_vet.up.sql"]
    trigger["Trigger gọi record_revision_capture<br/>db/migrations/20260928140000_nguoi_va_vet.up.sql"]
    strict["Thân hàm vết ở chế độ nghiêm<br/>db/migrations/20261010120000_vet_che_do_nghiem.up.sql"]
    query["I-018/1 kiểm hình dạng vết đã có<br/>db/reconcile/i018.sql"]
    proof["Gỡ CHECK lý do rồi cài lý do trắng<br/>db/reconcile/proof/i018_1.sql"]
    test["Thử ràng buộc và cùng giao dịch<br/>db/tests/i018_revision_before_after.sql"]
    strict_test["Thử thiếu lý do sửa<br/>db/tests/i018_strict_revision.sql"]
    runner["Chạy trên database kiểm<br/>scripts/db-check.sh"]
    rule --> layer
    layer --> shape
    layer --> trigger
    trigger --> strict
    layer --> query
    shape --> test
    strict --> strict_test
    proof --> query
    query --> runner
    test --> runner
    strict_test --> runner
    proof --> runner
```

Proof này chỉ làm mất nội dung lý do của một vết đã có rồi kiểm query
phát hiện. Header [i018.sql](../../../db/reconcile/i018.sql) tự nêu giới
hạn: không thể tìm mọi lần sửa vượt database mà chưa từng để lại vết.
Ngoài ra, miền `person_id` được các migration sau điều chỉnh cho một số
bảng, nên không lấy `NOT NULL` của migration đầu làm mô tả cuối cùng.
Đó là lý do đọc cả ràng buộc hiện hành, query và các sửa đổi về vết khách.

### 3.11. P2-09: sắp migration và thiết kế đường lùi

**Mục tiêu.** Dựng được từ đầu, lùi đúng một bước khi điều kiện cho phép,
và biết xử lý dấu lỗi mà không đoán trạng thái schema.

**Đầu vào.** Cả năm lát P2-04 đến P2-08, công cụ và khuôn tên **QC-05**.

**Đầu ra.** [07-thu-tu-migration.md](../../product/2-db/07-thu-tu-migration.md),
các cặp file trong [db/migrations/](../../../db/migrations/) và
[check-schema-names.sh](../../../scripts/check-schema-names.sh).
Quyết định đường lùi là **ADR-065** trong [sổ quyết định](../../decisions.md).

**Vì sao ở thứ tự này.** Phải thấy các liên kết thật mới biết gỡ đối tượng
nào trước. Trước khi đưa dữ liệu mồi vào để thử, cần phân biệt lỗi chạy
migration với việc cố gỡ một chỗ đã giữ dữ liệu.

**Ví dụ thật.**
[20261103120000_hop_tin.down.sql](../../../db/migrations/20261103120000_hop_tin.down.sql)
lấy khóa bảng, kiểm `station_message` còn dòng không, rồi mới gỡ trigger
và bảng. Đây là một ví dụ bổ sung sau pha đầu, dùng lại khuôn P2-09.

**Sai thì hỏng gì.** Một `down` không kiểm dữ liệu có thể gỡ luôn lịch sử.
Một lệnh `force` đoán số có thể làm công cụ tin rằng schema ở phiên bản khác
với thực tế; `force` chỉ sửa dấu phiên bản, không chạy bù SQL.

**Câu hỏi tự kiểm.** Sau một `down` bị khóa chặn, schema còn ở bước nào,
và vì sao không được lấy số `version` đang kèm `dirty` làm đáp án mặc định?

#### S7 — Dòng thời gian các migration hiện có

Mỗi tên dưới là một file `up` thật trong [db/migrations/](../../../db/migrations/),
và có file `down` cùng thân tên. Các nhóm chỉ giúp đọc; thứ tự áp vẫn là
mốc số ở đầu tên file, theo
[sổ migration §1](../../product/2-db/07-thu-tu-migration.md). Dãy này là ảnh
chụp ngày biên soạn, không thay sổ migration khi thêm bước mới.

```mermaid
timeline
    title S7 - Các file up theo thứ tự áp
    section Lõi và năm lát đầu
        20260927 : 20260927120000_ban_hang_loi.up.sql
        20260927 : 20260927140000_menu_gia.up.sql
        20260928 : 20260928090000_lien_he_don_mang_di.up.sql
        20260928 : 20260928100000_dau_lan_gui.up.sql
        20260928 : 20260928110000_ma_qr_ban.up.sql
        20260928 : 20260928120000_duong_tien.up.sql
        20260928 : 20260928130000_san_xuat_theo_me.up.sql
        20260928 : 20260928140000_nguoi_va_vet.up.sql
    section Admin đầu và phần bổ sung tháng 10
        20260930 : 20260930100000_so_nguyen_lieu.up.sql
        20260930 : 20260930110000_cham_cong.up.sql
        20260930 : 20260930120000_khoan_cua_nguoi.up.sql
        20261001 : 20261001120000_tra_no_dan.up.sql
        20261001 : 20261001130000_banh_lam_sai.up.sql
        20261001 : 20261001140000_khoang_chan_tao_don.up.sql
        20261001 : 20261001150000_dem_ket_doi_soat.up.sql
    section Siết vết và đường tiền
        20261005 : 20261005120000_khoa_so_dem_ngay_da_ky.up.sql
        20261005 : 20261005130000_vet_them_dong_con.up.sql
        20261006 : 20261006120000_ten_loi_tu_choi_trigger.up.sql
        20261009 : 20261009140000_no_don_le_va_doi_soat.up.sql
        20261010 : 20261010120000_vet_che_do_nghiem.up.sql
        20261011 : 20261011120000_mac_dinh_lua_chon.up.sql
        20261012 : 20261012120000_mo_lai_so_dem.up.sql
        20261013 : 20261013120000_giam_gia_ca_don.up.sql
    section Admin lượt hai và bán combo
        20261014 : 20261014140000_giao_viec.up.sql
        20261014 : 20261014150000_dao_tao.up.sql
        20261014 : 20261014160000_danh_muc_combo.up.sql
        20261014 : 20261014170000_tai_khoan.up.sql
        20261014 : 20261014180000_khoan_chi.up.sql
        20261015 : 20261015120000_ban_combo.up.sql
        20261015 : 20261015130000_ti_le_nhac_nguyen_lieu.up.sql
    section Số khai và khoản con
        20261018 : 20261018120000_so_toi_thieu.up.sql
        20261019 : 20261019120000_so_nguoi_dang_lam.up.sql
        20261019 : 20261019130000_huy_cham_cong_nghiem.up.sql
        20261019 : 20261019140000_an_lua_chon.up.sql
        20261022 : 20261022120000_huy_viec_khi_dong_phien.up.sql
        20261024 : 20261024120000_han_giao_viec.up.sql
        20261024 : 20261024140000_khoan_chi_chi_tiet.up.sql
    section Khách và hộp tin
        20261027 : 20261027120000_tai_khoan_khach.up.sql
        20261028 : 20261028090000_vet_cua_khach.up.sql
        20261028 : 20261028120000_khach_google.up.sql
        20261029 : 20261029120000_xac_nhan_gmail.up.sql
        20261103 : 20261103120000_hop_tin.up.sql
        20261104 : 20261104120000_bao_nghi.up.sql
        20261104 : 20261104180000_so_goi_model.up.sql
    section Siết đọc ghi và các lát mới
        20261117 : 20261117120000_chi_muc_duong_doc.up.sql
        20261119 : 20261119100000_anh_san_pham.up.sql
        20261120 : 20261120100000_khoa_sua_dong_don.up.sql
        20261120 : 20261120110000_ngay_ban_khop_moc.up.sql
        20261121 : 20261121090000_yeu_thich.up.sql
        20261122 : 20261122120000_gop_kho_khoan_chi.up.sql
        20261123 : 20261123120000_khoa_ngay_so_dem.up.sql
        20261124 : 20261124100000_combo_cap_nhat.up.sql
        20261124 : 20261124110000_anh_combo.up.sql
```

#### S9 — Đi tới, lùi có khóa chặn, dirty và dựng lại

```mermaid
flowchart TB
    before["Schema trước bước mới"]
    up["Chạy up trong giao dịch<br/>db/migrations/20261103120000_hop_tin.up.sql"]
    after["Schema sau bước mới"]
    down["Chạy down<br/>db/migrations/20261103120000_hop_tin.down.sql<br/>LOCK TABLE rồi kiểm dữ liệu"]
    empty["station_message rỗng"]
    occupied["station_message còn dòng"]
    removed["Gỡ trigger và bảng<br/>Trở về schema trước bước"]
    dirty_up["Up lỗi<br/>Giao dịch hủy, schema vẫn trước bước<br/>Dấu dirty ở bước định chạy"]
    dirty_down["Down bị từ chối<br/>Schema vẫn sau bước<br/>Dấu dirty ở số bước dưới"]
    inspect["Đọc lỗi và kiểm schema thực tế<br/>docs/product/2-db/07-thu-tu-migration.md mục 3"]
    force["force về phiên bản schema thực sự đang đứng<br/>Kiểm version sạch rồi mới chạy tiếp"]
    retry["Sau khi xử lý nguyên nhân<br/>Chạy lại lệnh phù hợp với schema hiện tại"]
    new_forward["Muốn đổi chỗ đã có dữ liệu<br/>Thiết kế migration mới đi tới"]
    lab["Database kiểm riêng từ số không<br/>scripts/db-check.sh"]
    roundtrip["Xuôi từng bước, chụp schema<br/>Lùi từng bước và so ảnh chụp<br/>Xuôi lại cả dãy"]
    seed["Nạp mồi, thử khóa chặn<br/>Gỡ dirty đúng bước, xuôi lại và so schema"]
    before --> up
    up --> after
    up --> dirty_up
    after --> down
    down --> empty
    down --> occupied
    empty --> removed
    occupied --> dirty_down
    dirty_up --> inspect
    dirty_down --> inspect
    inspect --> force
    force --> retry
    after --> new_forward
    removed --> up
    lab --> roundtrip
    roundtrip --> seed
    dirty_down -.-> new_forward
```

Trong S9, nhánh migration mới dành cho thay đổi cần giữ dữ liệu. Sau khi
sửa nguyên nhân và gỡ dấu lỗi đúng phiên bản, quy trình nguồn cho phép chạy
lại lệnh phù hợp với trạng thái thực tế. Không dùng sơ đồ làm một lệnh `force` chung cho mọi lỗi.
Dựng lại schema từ số không không chứng minh đã khôi phục dữ liệu bán hàng;
ranh giới ấy được nói rõ trong [sổ migration §5](../../product/2-db/07-thu-tu-migration.md).

### 3.12. P2-10: nạp dữ liệu mồi từ một nguồn

**Mục tiêu.** Có dữ liệu khởi đầu để thử cấu trúc và các ca giá bằng đúng
nguồn của quán, không tạo bảng giá thứ hai trong tài liệu học hay SQL viết tay.

**Đầu vào.** P2-04, P2-05 và các mục dữ kiện mà
[kế hoạch](../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md) chỉ tới.

**Đầu ra.** [08-du-lieu-moi.md](../../product/2-db/08-du-lieu-moi.md),
[seed.pl](../../../db/seed/seed.pl) và
[ma-qr-so-ban.sql](../../../db/seed/ma-qr-so-ban.sql).

**Vì sao ở thứ tự này.** Danh mục và cấu trúc bản chụp phải có trước khi
thử các ca giá. Dữ liệu mồi chuẩn còn làm nền cho bộ đối chiếu và scenario.

**Ví dụ thật.** `seed.pl` đọc nguồn lúc chạy; file tài liệu mồi giải thích
cách so danh mục và các ca giá với owner. Bộ kiểm dùng
[db-check.sh](../../../scripts/db-check.sh) để dựng và chấm trên database riêng.
Bài này không chép một giá hay danh mục giá nào từ kết quả đó.

**Sai thì hỏng gì.** Test có thể xanh với một menu do người viết test tự
đặt ra, trong khi schema không biểu diễn đủ menu mà dự án thực sự dùng.

**Câu hỏi tự kiểm.** Nếu owner đổi dữ kiện, phép kiểm nào sẽ buộc dữ liệu
mồi đọc lại nguồn, thay vì giữ một bản sao cũ trong file khác?

### 3.13. P2-11: biến các tập sai thành truy vấn đối chiếu

**Mục tiêu.** Phát hiện dữ liệu sai đã tồn tại và chứng minh bộ phát hiện
thực sự biết báo lỗi.

**Đầu vào.** Năm lát P2-04 đến P2-08, dữ liệu mồi P2-10, các tập đối chiếu
của pha 1 và phép kiểm quy ước từ P2-03.

**Đầu ra.** [09-doi-chieu-bat-bien.md](../../product/2-db/09-doi-chieu-bat-bien.md),
[db/reconcile/](../../../db/reconcile/),
[db/reconcile/proof/](../../../db/reconcile/proof/) và
[reconcile.sh](../../../scripts/reconcile.sh).

**Vì sao ở thứ tự này.** Query cần chỗ cất thật để đọc; proof cần dữ liệu
đúng làm nền rồi làm sai có chủ đích. Nếu chỉ chạy query trên các bảng rỗng,
đáp án rỗng có thể không chứng minh điều gì.

**Ví dụ thật.** S2 nối [i018_1.sql](../../../db/reconcile/proof/i018_1.sql)
với [i018.sql](../../../db/reconcile/i018.sql). Mỗi file bất biến có thể
chứa nhiều khối `-- @@`, một khối cho một tập; nhóm `QD` được kiểm riêng.
Header script mô tả phép so danh sách mã và xử lý mục chưa có câu hợp lệ.

**Sai thì hỏng gì.** Đếm số query thay vì so mã có thể để hai mã trùng che
mất một mã bị thiếu. Một câu luôn trả rỗng có thể nhận dấu xanh mãi dù không
đọc đúng dữ liệu.

**Câu hỏi tự kiểm.** Lỗi cài của bạn làm đúng tập dự kiến báo lỗi không?
Phạm vi chưa đối chiếu được đã được ghi trong owner, hay đang im lặng bỏ qua?

### 3.14. P2-13: diễn một buổi bán để chấm cả lược đồ

**Mục tiêu.** Chứng minh các lát ghép được thành chuỗi ghi và đọc, rồi chấm
ngược từng yêu cầu thay vì chỉ đếm bảng đã tạo.

**Đầu vào.** P2-03 đến P2-12 theo cột phụ thuộc của kế hoạch, cùng scenario
nghiệm thu được file cổng dẫn về owner.

**Đầu ra.** [11-cong-chat-luong-pha-2.md](../../product/2-db/11-cong-chat-luong-pha-2.md)
và [db/scenario/](../../../db/scenario/). Nơi quy định các ô cổng là
[kế hoạch pha 2 §9](../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md);
nơi giữ bằng chứng và ký là file cổng, không tick thêm một bản trong bài này.

**Vì sao ở thứ tự này.** Cần có ràng buộc, migration, dữ liệu mồi và bộ đối
chiếu để kiểm cả quá trình. Cổng là lúc tìm chỗ hở; không lặng lẽ thiết kế bù
để biến lần chấm thành dấu xanh.

**Ví dụ thật.** Ba file
[s1_qr_tai_ban.sql](../../../db/scenario/s1_qr_tai_ban.sql),
[s2_ba_don_mang_di.sql](../../../db/scenario/s2_ba_don_mang_di.sql),
[s3_doi_gia_giua_buoi.sql](../../../db/scenario/s3_doi_gia_giua_buoi.sql)
được đọc lại qua [doc_lai.sql](../../../db/scenario/doc_lai.sql), rồi
[yc.sql](../../../db/scenario/yc.sql) chấm yêu cầu. Header bộ kiểm nói rõ
các bước scenario được `COMMIT`, và phần đọc lại ở kết nối khác.

**Sai thì hỏng gì.** Test từng bảng có thể đúng mà chuỗi thao tác vẫn không
ghi đủ dữ liệu để đóng một lần bán hoặc đọc lại từ phiên kết nối mới.

**Câu hỏi tự kiểm.** Mỗi kết quả trong cổng là output chạy thật nào? Có
chỗ nào đang lấy sự tồn tại của file test làm bằng chứng test đã chạy không?

Các ô §9 kiểm những nhóm bằng chứng sau: phủ mã bất biến; query biết kêu;
ràng buộc tầng 1 có lời từ chối; yêu cầu dữ liệu có hai câu trả lời; đường
lùi chạy thật; dữ liệu mồi khớp nguồn; scenario đi hết; mốc tính tiền có
nguồn; ranh giới pha; câu nghiệp vụ không bị đoán thay; phần nợ pha 1 được
xử lý; các owner và mục lục có đường trỏ đúng. Đây là cách đọc danh sách
cổng, không phải một lần ký mới. Ngay cả khi có đủ bằng chứng, chuyển pha
vẫn cần người có quyền ký theo [file cổng §7](../../product/2-db/11-cong-chat-luong-pha-2.md).

### 3.15. P2-14: rà lại ranh giới và đường trỏ

**Mục tiêu.** Đảm bảo đầu ra pha 2 được pha sau đọc đúng vai và tìm được
đúng nguồn.

**Đầu vào.** P2-13 và toàn bộ đầu ra của pha 2.

**Đầu ra.** Biên bản rà trong
[file cổng pha 2](../../product/2-db/11-cong-chat-luong-pha-2.md), cùng các
pointer được đối chiếu với [mục lục sản phẩm](../../product/00-index.md).
Công cụ hỗ trợ là [check-phase-boundary.sh](../../../scripts/check-phase-boundary.sh).

**Vì sao ở thứ tự này.** Từng lát có thể đúng riêng nhưng một câu cũ ở pha
1 vẫn trỏ tới đề xuất lịch sử, hoặc một đoạn pha 2 tự nhận quyền thiết kế
cửa gọi. Rà sau khi các lát đã ghép mới thấy các lệch ấy.

**Ví dụ thật.** [Kế hoạch P2-14](../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md)
đòi đặt lệnh chưa lọc cạnh lệnh đã lọc. Mục đích là phân biệt một tập kết quả
rỗng thật với bộ lọc sai khiến dữ liệu biến mất.

**Sai thì hỏng gì.** Người viết backend có thể lấy một câu ngoài quyền
của pha 2 làm hợp đồng đã chốt; người đọc mới có thể mở nhầm bản không sở hữu schema.

**Câu hỏi tự kiểm.** Một người chưa đọc cuộc thảo luận có tìm tới migration
đang thắng và đúng owner của luật chỉ bằng các link trong tài liệu không?

### 3.16. Lane P2A: thêm quản trị bằng cùng cách làm

**Mục tiêu.** Dựng từng lát admin đã đủ đầu vào, dùng lại quy ước và người,
không biến phần chưa rõ thành cột mặc định có vẻ hợp lý.

**Đầu vào.** [Kế hoạch admin](../../../master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md),
yêu cầu pha 1 được bổ sung, cùng quy ước và cơ chế người, vết của pha 2.

**Đầu ra.** Các file lược đồ từ
[12 nguyên liệu](../../product/2-db/12-luoc-do-nguyen-lieu.md),
[13 chấm công](../../product/2-db/13-luoc-do-cham-cong.md),
[14 khoản của người](../../product/2-db/14-luoc-do-khoan-cua-nguoi.md),
[15 khoản chi](../../product/2-db/15-luoc-do-khoan-chi.md),
[16 giao việc](../../product/2-db/16-luoc-do-giao-viec.md),
[17 đào tạo](../../product/2-db/17-luoc-do-dao-tao.md),
[18 danh mục và combo](../../product/2-db/18-luoc-do-danh-muc-combo.md), tới
[19 tài khoản](../../product/2-db/19-luoc-do-tai-khoan.md).
Cổng và bộ đối chiếu được mở rộng tại hai file chung, không mở một cổng riêng
không liên hệ với phần bán hàng.

**Vì sao ở thứ tự này.** Lượt đầu P2A-01 làm yêu cầu trước P2A-02 đến P2A-05;
P2A-06 làm mồi, P2A-07 đối chiếu, P2A-08 chấm cổng, P2A-09 rà ranh giới.
Lượt hai P2A-10 làm yêu cầu rồi có P2A-11 giao việc, P2A-12 đào tạo,
P2A-13 danh mục và combo; P2A-14 theo thiết kế tài khoản được duyệt riêng.
P2A-15 ghép đối chiếu và cổng, P2A-16 rà lại. Cột phụ thuộc trong kế hoạch
còn chỉ rõ các điều kiện riêng; riêng vế hướng dẫn của P2A-12 cần P2A-11.
Không lấy số bước làm lời khẳng định tất cả đã chạy nối đuôi nhau.

**Ví dụ thật.** `supply_day_entry` trỏ `person`, không dựng một loại người
nhập kho khác. Test
[i025_supply_numbers_entered_by_a_person.sql](../../../db/tests/i025_supply_numbers_entered_by_a_person.sql)
kiểm dấu người; ý nghĩa luật ở **I-025**, xem
[bất biến](../../../quality/invariants.md). Hai scenario admin ở
[s4_ngay_quan_tri.sql](../../../db/scenario/s4_ngay_quan_tri.sql) và
[s5_ngay_quan_tri_luot_hai.sql](../../../db/scenario/s5_ngay_quan_tri_luot_hai.sql).

**Sai thì hỏng gì.** Dựng sẵn kỳ lương hoặc công thức chưa có đầu vào sẽ
biến một suy đoán của người viết schema thành dữ liệu mà pha sau tưởng đã được chốt.

**Câu hỏi tự kiểm.** Mỗi cột admin của bạn đang trả lời yêu cầu nào? Phần
chưa có câu trả lời có thật sự cần chỗ cất ngay hay đang được tự thiết kế hộ?

#### S3g — ER nguyên liệu

```mermaid
erDiagram
    supply_item {
        bigint id PK
        text name UK
        text purchase_unit
        timestamptz created_at
        numeric reminder_ratio
        timestamptz deleted_at
        bigint deleted_by_person_id FK
    }
    supply_day_entry {
        bigint id PK
        bigint supply_item_id FK
        date entry_date
        text kind_code
        numeric entered_measure
        bigint person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person o|..o{ supply_item : "deleted_by_person_id"
    supply_item ||..o{ supply_day_entry : "supply_item_id"
    person ||..o{ supply_day_entry : "person_id"
```

Cột dấu ngừng dùng trong hình là bổ sung sau của
[lát gộp kho](../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md).
Đừng đọc giới hạn lịch sử ở file 12 như thể chưa có migration bổ sung.

#### S3h — ER chấm công

```mermaid
erDiagram
    attendance_day {
        bigint id PK
        bigint worker_person_id FK
        date work_date
        bigint person_id FK
        timestamptz created_at
        timestamptz cancelled_at
        bigint cancelled_by_person_id FK
        text cancel_note
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ attendance_day : "worker_person_id"
    person ||..o{ attendance_day : "person_id"
    person o|..o{ attendance_day : "cancelled_by_person_id"
```

#### S3i — ER khoản của người

```mermaid
erDiagram
    staff_advance {
        bigint id PK
        bigint worker_person_id FK
        bigint amount_vnd
        date paid_date
        bigint approver_person_id FK
        bigint person_id FK
        timestamptz created_at
    }
    holiday_bonus {
        bigint id PK
        bigint worker_person_id FK
        bigint amount_vnd
        date paid_date
        bigint person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ staff_advance : "worker_person_id"
    person ||..o{ staff_advance : "approver_person_id"
    person ||..o{ staff_advance : "person_id"
    person ||..o{ holiday_bonus : "worker_person_id"
    person ||..o{ holiday_bonus : "person_id"
```

#### S3j — ER khoản chi và phần nối sổ lượng

```mermaid
erDiagram
    expense_category {
        bigint id PK
        text name UK
        boolean paid_from_till
        timestamptz created_at
        timestamptz deleted_at
        bigint deleted_by_person_id FK
        boolean tracks_supply
    }
    expense_item {
        bigint id PK
        bigint expense_category_id FK
        text name
        timestamptz created_at
        timestamptz deleted_at
        bigint deleted_by_person_id FK
        boolean tracks_supply FK
        bigint supply_item_id FK, UK
    }
    expense {
        bigint id PK
        bigint expense_category_id FK
        bigint amount_vnd
        date paid_date
        bigint person_id FK
        timestamptz created_at
        bigint expense_item_id FK
        timestamptz deleted_at
        bigint deleted_by_person_id FK
        date received_date
    }
    supply_item {
        bigint id PK
        text name UK
    }
    person {
        bigint id PK
        text display_name
    }
    person o|..o{ expense_category : "deleted_by_person_id"
    expense_category ||..o{ expense : "expense_category_id"
    person ||..o{ expense : "person_id"
    person o|..o{ expense : "deleted_by_person_id"
    expense_item o|..o{ expense : "expense_item_id và expense_category_id"
    expense_category ||..o{ expense_item : "expense_category_id"
    person o|..o{ expense_item : "deleted_by_person_id"
    expense_category ||..o{ expense_item : "expense_category_id và tracks_supply"
    supply_item o|..o| expense_item : "supply_item_id"
```

`expense_item` là phần thêm sau lượt dựng hai bảng khoản chi đầu tiên.
Liên kết tới `supply_item`, cờ `tracks_supply` và `received_date` có nguồn tại
[migration gộp kho](../../../db/migrations/20261122120000_gop_kho_khoan_chi.up.sql).
Các trigger kiểm hoãn tên và dấu ngừng cần được đọc cùng ER, không thể hiện
hết bằng một đường nối. Luật ở **I-025**, **I-026**, **I-029** và **ADR-147**,
xem [bất biến](../../../quality/invariants.md) và [quyết định](../../decisions.md).

#### S3k — ER giao việc

```mermaid
erDiagram
    assigned_task {
        bigint id PK
        text content
        bigint assignee_person_id FK
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
        timestamptz due_at
    }
    assigned_task_mark {
        bigint id PK
        bigint assigned_task_id FK
        text mark_code
        bigint person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ assigned_task : "assignee_person_id"
    person ||..o{ assigned_task : "person_id"
    person o|..o{ assigned_task : "hidden_by_person_id"
    assigned_task ||..o{ assigned_task_mark : "assigned_task_id"
    person ||..o{ assigned_task_mark : "person_id"
```

#### S3l — ER đào tạo và hướng dẫn gắn việc

```mermaid
erDiagram
    assigned_task_guide {
        bigint id PK
        bigint assigned_task_id FK
        text guide_kind_code
        text body
        text file_code
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
    }
    training_record {
        bigint id PK
        bigint trainee_person_id FK
        text remark
        text rating_code
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
    }
    assigned_task {
        bigint id PK
    }
    person {
        bigint id PK
        text display_name
    }
    assigned_task ||..o{ assigned_task_guide : "assigned_task_id"
    person ||..o{ assigned_task_guide : "person_id"
    person o|..o{ assigned_task_guide : "hidden_by_person_id"
    person ||..o{ training_record : "trainee_person_id"
    person ||..o{ training_record : "person_id"
    person o|..o{ training_record : "hidden_by_person_id"
```

#### S3m — ER danh mục, combo và phụ thu riêng

```mermaid
erDiagram
    menu_category {
        bigint id PK
        text name
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
    }
    menu_item_category {
        bigint id PK
        bigint menu_item_id FK, UK
        bigint menu_category_id FK
        bigint person_id FK
        timestamptz created_at
    }
    menu_combo {
        bigint id PK
        text name
        bigint price_vnd
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
        text image_code
    }
    menu_combo_item {
        bigint id PK
        bigint menu_combo_id FK
        bigint menu_item_id FK
        integer quantity
        timestamptz created_at
        timestamptz retired_at
    }
    menu_combo_item_option_surcharge {
        bigint id PK
        bigint menu_combo_item_id FK
        bigint menu_option_id FK
        bigint surcharge_vnd
        bigint person_id FK
        timestamptz created_at
    }
    menu_item {
        bigint id PK
        text name UK
    }
    menu_option {
        bigint id PK
        text name
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ menu_category : "person_id"
    person o|..o{ menu_category : "hidden_by_person_id"
    menu_item ||..o| menu_item_category : "menu_item_id"
    menu_category ||..o{ menu_item_category : "menu_category_id"
    person ||..o{ menu_item_category : "person_id"
    person ||..o{ menu_combo : "person_id"
    person o|..o{ menu_combo : "hidden_by_person_id"
    menu_combo ||..o{ menu_combo_item : "menu_combo_id"
    menu_item ||..o{ menu_combo_item : "menu_item_id"
    menu_combo_item ||..o{ menu_combo_item_option_surcharge : "menu_combo_item_id"
    menu_option ||..o{ menu_combo_item_option_surcharge : "menu_option_id"
    person ||..o{ menu_combo_item_option_surcharge : "person_id"
```

Phần `menu_combo_item_option_surcharge` và quan hệ cha con của `order_line`
đến từ [lát bán combo](../../product/2-db/20-luoc-do-ban-combo.md).
`menu_combo_item.retired_at` được thêm bởi
[migration cập nhật combo](../../../db/migrations/20261124100000_combo_cap_nhat.up.sql).
Chỉ mục duy nhất có điều kiện ở đó không được ký hiệu thành UK vô điều kiện
trong hình.

#### S3n — ER tài khoản người làm

```mermaid
erDiagram
    account {
        bigint id PK
        text username UK
        text email UK
        text requested_display_name
        text status
        bigint person_id FK, UK
        text role_code
        timestamptz decided_at
        bigint decided_by_person_id FK
        timestamptz created_at
        text phone UK
    }
    account_password {
        bigint id PK
        bigint account_id FK
        text password_hash
        bigint set_by_person_id FK
        boolean must_change_password
        timestamptz created_at
    }
    login_session {
        bigint id PK
        bigint account_id FK
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz ended_at
        text end_reason
        bigint counter_duty_id FK, UK
    }
    password_reset {
        bigint id PK
        bigint account_id FK
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz used_at
    }
    person {
        bigint id PK
        text display_name
    }
    counter_duty {
        bigint id PK
    }
    person o|..o| account : "person_id"
    person o|..o{ account : "decided_by_person_id"
    account ||..o{ account_password : "account_id"
    person o|..o{ account_password : "set_by_person_id"
    account ||..o{ login_session : "account_id"
    counter_duty o|..o| login_session : "counter_duty_id"
    account ||..o{ password_reset : "account_id"
```

Khóa ngoại về `person` không có nghĩa một tài khoản luôn đã gắn người:
hình trạng thái và điều kiện gắn thuộc
[lát tài khoản](../../product/2-db/19-luoc-do-tai-khoan.md), luật **I-033**
ở [bất biến](../../../quality/invariants.md). Mã phiên được lưu dạng băm
`bytea`, khác cột bản băm mật khẩu `text`.

### 3.17. Các lát thêm sau: mở rộng mà vẫn truy ngược được nguồn

**Mục tiêu.** Cho schema đáp ứng đầu vào mới mà không viết lại lịch sử thiết
kế hoặc sửa migration cũ đã commit.

**Đầu vào.** Yêu cầu đã được owner cập nhật, thiết kế được duyệt và schema
hiện hành. Một tính năng mới không tự cho phép đoán thêm luật.

**Đầu ra.** Các lát
[20 bán combo](../../product/2-db/20-luoc-do-ban-combo.md),
[21 số tối thiểu](../../product/2-db/21-luoc-do-so-toi-thieu.md),
[22 số người đang làm](../../product/2-db/22-luoc-do-so-nguoi-dang-lam.md),
[23 tài khoản khách](../../product/2-db/23-luoc-do-tai-khoan-khach.md),
[24 Google](../../product/2-db/24-luoc-do-khach-google.md),
[25 xác nhận Gmail](../../product/2-db/25-luoc-do-xac-nhan-gmail.md),
[26 hộp tin](../../product/2-db/26-luoc-do-hop-tin.md),
[27 báo nghỉ](../../product/2-db/27-luoc-do-bao-nghi.md),
[28 sổ gọi model](../../product/2-db/28-luoc-do-so-goi-model.md),
[29 yêu thích](../../product/2-db/29-luoc-do-yeu-thich.md) và
[30 gộp kho vào khoản chi](../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md),
mỗi lát dẫn tới migration và bằng chứng liên quan.

**Vì sao ở thứ tự này.** Có lát thêm bảng riêng, có lát nối hai nhóm cũ,
có lát chỉ siết quyền hoặc thêm chỉ mục. Cần xem toàn dãy hiện hành trước
khi chọn cách mở rộng, để không khôi phục một giả định đã bị migration sau thay thế.

**Ví dụ thật.** Tài khoản khách dùng các bảng `customer_*`; yêu thích dùng
`customer_favourite_*` để tham chiếu menu. So hình cột của chúng với bản
chụp trên `order_line` cho thấy hai mục đích lưu dữ liệu khác nhau. Lý do
đã được quyết ở **ADR-145** trong [sổ quyết định](../../decisions.md), không
được tự coi mọi tham chiếu món đều cần một cột giá chụp. Với gộp kho, test
[kc02_supply_expense_link.sql](../../../db/tests/kc02_supply_expense_link.sql)
kiểm quan hệ mới và các trigger của nó.

**Sai thì hỏng gì.** Tái dùng một bảng chỉ vì trông giống có thể trộn tài
khoản người làm với khách, hoặc trộn cấu hình yêu thích với lịch sử đã bán.
Thêm liên kết khoản chi mà không xét khóa ghép có thể làm hai phía lệch nhau.

**Câu hỏi tự kiểm.** Lát mới của bạn bổ sung một đối tượng thật, một quan
hệ mới, hay chỉ một đường đọc? Bằng chứng nào khiến bạn chọn thêm bảng thay
vì thêm cột hoặc dùng lại bảng đã có?

#### S3o — ER tài khoản khách, Google và xác nhận Gmail

```mermaid
erDiagram
    customer_account {
        bigint id PK
        text phone UK
        text email UK
        text display_name
        text delivery_name
        text delivery_phone
        text delivery_address
        timestamptz delivery_updated_at
        timestamptz created_at
        text pending_email
    }
    customer_password {
        bigint id PK
        bigint customer_account_id FK
        text password_hash
        timestamptz created_at
    }
    customer_session {
        bigint id PK
        bigint customer_account_id FK
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz ended_at
        text end_reason
    }
    customer_password_reset {
        bigint id PK
        bigint customer_account_id FK
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz used_at
    }
    customer_google_identity {
        bigint id PK
        bigint customer_account_id FK, UK
        text google_sub_code UK
        timestamptz created_at
    }
    customer_email_verification {
        bigint id PK
        bigint customer_account_id FK
        text email
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz used_at
    }
    sales_order {
        bigint id PK
        text status
    }
    customer_account ||..o{ customer_password : "customer_account_id"
    customer_account ||..o{ customer_session : "customer_account_id"
    customer_account ||..o{ customer_password_reset : "customer_account_id"
    customer_account ||..o| customer_google_identity : "customer_account_id"
    customer_account ||..o{ customer_email_verification : "customer_account_id"
```

Nguồn từng bước và test ở các file 23, 24, 25 được dẫn trên. Không vẽ một
quan hệ giữa `customer_account` và `person` vì migration không có khóa ngoại ấy.

#### S3p — ER hộp tin và báo nghỉ

```mermaid
erDiagram
    station_message {
        bigint id PK
        bigint sender_person_id FK
        bigint recipient_person_id FK
        text work_code
        text body
        bigint dining_table_id FK
        bigint reply_to_message_id FK
        text submission_code UK
        timestamptz created_at
    }
    leave_notice {
        bigint id PK
        bigint person_id FK
        date leave_date
        text submission_code
        timestamptz created_at
        timestamptz acknowledged_at
        bigint acknowledged_by_person_id FK
        timestamptz cancelled_at
        bigint cancelled_by_person_id FK
    }
    person {
        bigint id PK
        text display_name
    }
    dining_table {
        bigint id PK
    }
    person ||..o{ station_message : "sender_person_id"
    person o|..o{ station_message : "recipient_person_id"
    dining_table o|..o{ station_message : "dining_table_id"
    station_message o|..o{ station_message : "reply_to_message_id"
    person ||..o{ leave_notice : "person_id"
    person o|..o{ leave_notice : "acknowledged_by_person_id"
    person o|..o{ leave_notice : "cancelled_by_person_id"
```

Quan hệ `station_message` tự nối lại chính nó biểu diễn tin được trả lời.
Phần phối hợp giữa `leave_notice` và `attendance_day` dùng trigger và khóa
chung trong [migration báo nghỉ](../../../db/migrations/20261104120000_bao_nghi.up.sql),
không phải một khóa ngoại trực tiếp để vẽ thêm tùy ý. Luật tương ứng ở
**I-038**, **I-039**, xem [bất biến](../../../quality/invariants.md).

#### S3q — ER món yêu thích và bộ món

```mermaid
erDiagram
    customer_favourite_set {
        bigint id PK
        bigint customer_account_id FK
        text kind
        text name
        timestamptz created_at
        timestamptz removed_at
    }
    customer_favourite_line {
        bigint id PK
        bigint customer_account_id FK
        bigint favourite_set_id FK
        bigint parent_line_id FK
        bigint menu_item_id FK
        bigint menu_combo_id FK
        integer quantity
        timestamptz created_at
        timestamptz removed_at
    }
    customer_favourite_line_option {
        bigint id PK
        bigint favourite_line_id FK
        bigint menu_option_id FK
        timestamptz created_at
    }
    customer_account {
        bigint id PK
        text display_name
    }
    menu_item {
        bigint id PK
        text name UK
    }
    menu_combo {
        bigint id PK
        text name
    }
    menu_option {
        bigint id PK
        text name
    }
    customer_account ||..o{ customer_favourite_set : "customer_account_id"
    customer_account ||..o{ customer_favourite_line : "customer_account_id"
    customer_favourite_set o|..o{ customer_favourite_line : "favourite_set_id và customer_account_id"
    customer_favourite_line o|..o{ customer_favourite_line : "parent_line_id và customer_account_id"
    menu_item o|..o{ customer_favourite_line : "menu_item_id"
    menu_combo o|..o{ customer_favourite_line : "menu_combo_id"
    customer_favourite_line ||..o{ customer_favourite_line_option : "favourite_line_id"
    menu_option ||..o{ customer_favourite_line_option : "menu_option_id"
```

Các quan hệ cùng khách và cùng bộ có điều kiện ghép và trigger được ghi ở
[migration yêu thích](../../../db/migrations/20261121090000_yeu_thich.up.sql).
Đường cha con trong ER không thay cho toàn bộ điều kiện ấy.

#### S3r — ER số khai theo ngày và sổ gọi model

```mermaid
erDiagram
    daily_minimum {
        bigint id PK
        date sale_date UK
        integer minimum_banh
        integer minimum_workers
        bigint person_id FK
        timestamptz created_at
    }
    workers_present_declaration {
        bigint id PK
        date sale_date
        integer worker_count
        bigint person_id FK
        timestamptz created_at
    }
    model_call {
        bigint id PK
        text provider_code
        text model_code
        bigint reserved_microusd
        timestamptz created_at
        timestamptz settled_at
        integer input_token_count
        integer output_token_count
        bigint cost_microusd
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ daily_minimum : "person_id"
    person ||..o{ workers_present_declaration : "person_id"
```

`model_call` không có khóa ngoại về các bảng khai ngày trong hình: đặt cạnh
nhau chỉ để học những bảng bổ sung nhỏ. Mệnh đề sổ gọi là **I-040**, xem
[bất biến](../../../quality/invariants.md); kiểu tiền của sổ này là trường
hợp được nói riêng trong [lát 28](../../product/2-db/28-luoc-do-so-goi-model.md).
Không áp hậu tố `_vnd` bằng cách đổi tên hoặc đổi đơn vị của nó trong bài học.

#### S3s — ER các khoảng ngừng nhận đơn

```mermaid
erDiagram
    order_intake_pause {
        bigint id PK
        timestamptz started_at
        bigint started_by_person_id FK
        timestamptz ended_at
        bigint ended_by_person_id FK
        timestamptz created_at
    }
    shop_blind_spell {
        bigint id PK
        timestamptz started_at
        bigint declared_by_person_id FK
        timestamptz ended_at
        bigint ended_by_person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ order_intake_pause : "started_by_person_id"
    person o|..o{ order_intake_pause : "ended_by_person_id"
    person o|..o{ shop_blind_spell : "declared_by_person_id"
    person o|..o{ shop_blind_spell : "ended_by_person_id"
```

Hai bảng bổ sung này được mô tả ở
[lát người và vết](../../product/2-db/06-luoc-do-nguoi-va-vet.md) và
[migration khoảng chặn](../../../db/migrations/20261001140000_khoang_chan_tao_don.up.sql).
Yêu cầu liên quan là **YC-34** trong
[owner pha 1](../../product/1-system-design/04-yeu-cau-du-lieu.md).

## 4. S4 — Bản đồ toàn schema để lần qua các lát

Đây là một bản đồ gồm tên mọi bảng nghiệp vụ trong các migration tại nền
bài. Các cạnh là những khóa ngoại chính được chọn để nối các lát; các khóa
kiểm ngược, vai người phụ và chi tiết khóa ghép xem S3 và migration. Không
có cạnh từ mọi bảng tới `record_revision`: trigger ghi vết không phải khóa
ngoại. Một bảng đứng riêng như `model_call` vẫn có mặt để người học biết nó
không bị bỏ quên. Sổ phiên bản kỹ thuật của công cụ migration không thuộc
các bảng nghiệp vụ do các file này tạo.

```mermaid
erDiagram
    dining_table
    table_session
    table_session_member
    sales_order
    order_line
    menu_component
    menu_item
    menu_item_component
    option_group
    menu_option
    menu_item_option_group
    option_group_prerequisite
    order_line_component
    order_line_option
    qr_code
    bill
    debt_collection
    prepayment
    refund
    prepayment_use
    opening_float
    opening_float_line
    menu_component_station
    station_job
    production_batch
    production_batch_item
    station_job_transfer
    person
    counter_duty
    paper_ledger
    record_revision
    supply_item
    supply_day_entry
    attendance_day
    staff_advance
    holiday_bonus
    wrong_make_note
    order_intake_pause
    shop_blind_spell
    cash_count
    cash_count_line
    reconciled_day
    reconciled_day_reopening
    assigned_task
    assigned_task_mark
    assigned_task_guide
    training_record
    menu_category
    menu_item_category
    menu_combo
    menu_combo_item
    account
    account_password
    login_session
    password_reset
    expense_category
    expense
    menu_combo_item_option_surcharge
    daily_minimum
    workers_present_declaration
    expense_item
    customer_account
    customer_password
    customer_session
    customer_password_reset
    customer_google_identity
    customer_email_verification
    station_message
    leave_notice
    model_call
    customer_favourite_set
    customer_favourite_line
    customer_favourite_line_option
    table_session ||..o{ table_session_member : "table_session_id và session_closed"
    dining_table ||..o{ table_session_member : "dining_table_id"
    person o|..o{ table_session_member : "person_id"
    table_session_member o|..o{ sales_order : "table_session_id và dining_table_id"
    qr_code o|..o{ sales_order : "qr_code_id và dining_table_id"
    customer_account o|..o{ sales_order : "customer_account_id"
    sales_order ||..o{ order_line : "sales_order_id"
    menu_item o|..o{ order_line : "menu_item_id"
    menu_combo o|..o{ order_line : "menu_combo_id"
    order_line o|..o{ order_line : "parent_order_line_id và sales_order_id và parent_is_combo_line và is_takeaway"
    menu_item ||..o{ menu_item_component : "menu_item_id"
    menu_component ||..o{ menu_item_component : "menu_component_id"
    option_group ||..o{ menu_option : "option_group_id"
    menu_item ||..o{ menu_item_option_group : "menu_item_id"
    option_group ||..o{ menu_item_option_group : "option_group_id"
    option_group ||..o{ option_group_prerequisite : "option_group_id"
    menu_option ||..o{ option_group_prerequisite : "menu_option_id"
    order_line ||..o{ order_line_component : "order_line_id và line_component_count"
    menu_component ||..o{ order_line_component : "menu_component_id"
    order_line ||..o{ order_line_option : "order_line_id"
    menu_option ||..o{ order_line_option : "menu_option_id"
    dining_table ||..o{ qr_code : "dining_table_id"
    person ||..o{ qr_code : "person_id"
    table_session o|..o| bill : "table_session_id"
    sales_order o|..o| bill : "sales_order_id"
    person ||..o{ bill : "person_id"
    paper_ledger o|..o{ bill : "paper_ledger_id và sale_date và paper_entry_count"
    bill ||..o{ debt_collection : "bill_id và debt_vnd"
    person ||..o{ debt_collection : "person_id"
    debt_collection o|..o| debt_collection : "bill_id và remaining_before_vnd"
    sales_order ||..o| prepayment : "sales_order_id"
    person ||..o{ prepayment : "person_id"
    bill o|..o{ refund : "bill_id"
    prepayment o|..o{ refund : "prepayment_id"
    person ||..o{ refund : "person_id"
    prepayment ||..o{ prepayment_use : "prepayment_id và sales_order_id"
    bill o|..o| prepayment_use : "bill_id và sales_order_id và take_cash_vnd và take_transfer_vnd"
    refund o|..o| prepayment_use : "refund_id và prepayment_id và take_vnd"
    person ||..o{ opening_float : "person_id"
    opening_float ||..o{ opening_float_line : "opening_float_id"
    menu_component ||..o{ menu_component_station : "menu_component_id"
    sales_order ||..o{ station_job : "sales_order_id"
    order_line o|..o{ station_job : "order_line_id và sales_order_id và line_quantity"
    order_line_component o|..o{ station_job : "order_line_component_id và order_line_id và component_quantity"
    person ||..o{ production_batch : "made_by_person_id"
    production_batch ||..o{ production_batch_item : "production_batch_id và batch_rolled_back"
    station_job ||..o{ production_batch_item : "made_for_station_job_id"
    production_batch_item ||..o{ station_job_transfer : "production_batch_item_id"
    station_job ||..o{ station_job_transfer : "from_station_job_id"
    person ||..o{ station_job_transfer : "person_id"
    person ||..o{ counter_duty : "person_id"
    person ||..o{ paper_ledger : "person_id"
    person o|..o{ record_revision : "person_id"
    supply_item ||..o{ supply_day_entry : "supply_item_id"
    person ||..o{ supply_day_entry : "person_id"
    person ||..o{ attendance_day : "worker_person_id"
    person ||..o{ staff_advance : "worker_person_id"
    person ||..o{ holiday_bonus : "worker_person_id"
    station_job ||..o{ wrong_make_note : "station_job_id và sales_order_id"
    sales_order ||..o{ wrong_make_note : "sales_order_id"
    person ||..o{ wrong_make_note : "person_id"
    person ||..o{ order_intake_pause : "started_by_person_id"
    person o|..o{ shop_blind_spell : "declared_by_person_id"
    person ||..o{ cash_count : "person_id"
    cash_count ||..o{ cash_count_line : "cash_count_id"
    cash_count ||..o{ reconciled_day : "sale_date"
    opening_float ||..o{ reconciled_day : "sale_date"
    person ||..o{ reconciled_day : "person_id"
    reconciled_day ||..o| reconciled_day_reopening : "reconciled_day_id và sale_date"
    person ||..o{ reconciled_day_reopening : "person_id"
    person ||..o{ assigned_task : "assignee_person_id"
    assigned_task ||..o{ assigned_task_mark : "assigned_task_id"
    person ||..o{ assigned_task_mark : "person_id"
    assigned_task ||..o{ assigned_task_guide : "assigned_task_id"
    person ||..o{ assigned_task_guide : "person_id"
    person ||..o{ training_record : "trainee_person_id"
    person ||..o{ menu_category : "person_id"
    menu_item ||..o| menu_item_category : "menu_item_id"
    menu_category ||..o{ menu_item_category : "menu_category_id"
    person ||..o{ menu_item_category : "person_id"
    person ||..o{ menu_combo : "person_id"
    menu_combo ||..o{ menu_combo_item : "menu_combo_id"
    menu_item ||..o{ menu_combo_item : "menu_item_id"
    person o|..o| account : "person_id"
    account ||..o{ account_password : "account_id"
    account ||..o{ login_session : "account_id"
    counter_duty o|..o| login_session : "counter_duty_id"
    account ||..o{ password_reset : "account_id"
    expense_category ||..o{ expense : "expense_category_id"
    person ||..o{ expense : "person_id"
    expense_item o|..o{ expense : "expense_item_id và expense_category_id"
    menu_combo_item ||..o{ menu_combo_item_option_surcharge : "menu_combo_item_id"
    menu_option ||..o{ menu_combo_item_option_surcharge : "menu_option_id"
    person ||..o{ menu_combo_item_option_surcharge : "person_id"
    person ||..o{ daily_minimum : "person_id"
    person ||..o{ workers_present_declaration : "person_id"
    expense_category ||..o{ expense_item : "expense_category_id"
    supply_item o|..o| expense_item : "supply_item_id"
    customer_account ||..o{ customer_password : "customer_account_id"
    customer_account ||..o{ customer_session : "customer_account_id"
    customer_account ||..o{ customer_password_reset : "customer_account_id"
    customer_account ||..o| customer_google_identity : "customer_account_id"
    customer_account ||..o{ customer_email_verification : "customer_account_id"
    person ||..o{ station_message : "sender_person_id"
    dining_table o|..o{ station_message : "dining_table_id"
    station_message o|..o{ station_message : "reply_to_message_id"
    person ||..o{ leave_notice : "person_id"
    customer_account ||..o{ customer_favourite_set : "customer_account_id"
    customer_account ||..o{ customer_favourite_line : "customer_account_id"
    customer_favourite_set o|..o{ customer_favourite_line : "favourite_set_id và customer_account_id"
    customer_favourite_line o|..o{ customer_favourite_line : "parent_line_id và customer_account_id"
    menu_item o|..o{ customer_favourite_line : "menu_item_id"
    menu_combo o|..o{ customer_favourite_line : "menu_combo_id"
    customer_favourite_line ||..o{ customer_favourite_line_option : "favourite_line_id"
    menu_option ||..o{ customer_favourite_line_option : "menu_option_id"
```

Một cách đọc là đi từ `customer_account` tới `sales_order`, xuống
`order_line`, rồi nhìn hai hướng: bản chụp menu và việc trạm. Từ đơn nhìn
sang `bill` để chuyển sang đường tiền. `person` nối nhiều lát qua dấu người;
điều đó không biến mọi người có tham chiếu thành người được phép thao tác.
Quyền và cửa ghi cần đọc ở owner của pha sau.

## 5. Công thức thêm một bảng mới hôm nay

Đừng bắt đầu bằng một câu `CREATE TABLE`. Hãy bắt đầu bằng câu hỏi cần đọc
lại sau này và trạng thái sai cần chặn. Nếu câu trả lời chưa có trong owner,
người thi công đưa câu hỏi cho người quyết định; không đặt một mặc định để
lấp chỗ trống. Phần sau là quy trình học để chuẩn bị một thay đổi DB riêng,
không phải quyền sửa các owner trong một task chỉ viết tài liệu.

1. **Truy câu hỏi về nguồn.** Tìm yêu cầu `YC`, bất biến `I` và tầng giữ
   liên quan. Nếu thay đổi đòi luật mới, người có quyền cập nhật owner và
   thiết kế trước. Đọc các trường hợp đang để trống trong file lát.
2. **Xác định thứ có lịch sử riêng.** Viết một ví dụ đọc lại, rồi hỏi bảng
   hiện có đã giữ được chưa. Tách danh mục khỏi sự kiện, bản chụp khỏi tham
   chiếu hiện hành. Chọn một bảng mới phải có lý do dữ liệu, không chỉ vì
   một màn hình mới xuất hiện.
3. **Thiết kế khóa và các dấu.** Dùng quy ước `QD` và `QC` hiện hành để chọn
   `id`, kiểu, mốc, người, dấu ngừng hay hủy nếu đã có nguồn. Chỉ rõ khóa
   ngoại ghép nào giữ quan hệ cùng chủ, cùng đơn hoặc cùng loại. Xác định
   cột nào được suy ra thay vì cho phép ghi thêm một bản tổng.
4. **Vẽ giao dịch và quyền ghi.** Chỉ rõ các dòng cùng thành hoặc cùng hủy,
   ràng buộc nào hoãn tới cuối, có cần khóa để hai giao dịch không cùng
   quyết trên dữ liệu cũ không. Gắn cơ chế vết theo **QD-52**; kiểm quyền
   của `shop_app`, không chỉ chạy thử bằng chủ bảng. Các câu này cần review
   ở task thay đổi dữ liệu tương ứng, không tự hạ thành việc sửa tài liệu.
5. **Thêm cặp migration mới ở cuối dãy.** Theo **QC-05** và sổ migration,
   không sửa file đã commit, không chèn mốc vào giữa. Nếu bảng cũ đã có dữ
   liệu, thiết kế chuyển dữ liệu cho cột mới bắt buộc; không bịa giá trị
   lịch sử. `down` có khóa chặn phù hợp, gỡ đúng thứ `up` thêm. Bước chỉ đổi
   ràng buộc hay chỉ mục cần lý do rõ nếu không có dữ liệu để chặn.
6. **Viết bằng chứng ngay với lát.** Có test đi qua và test từ chối,
   test hủy giao dịch khi nhiều dòng phụ thuộc nhau, proof cài lỗi cho
   query tương ứng. Với hành vi đồng thời, cần phép thử hai kết nối phù
   hợp thay vì hai lệnh nối tiếp. Đọc
   [09-doi-chieu-bat-bien.md](../../product/2-db/09-doi-chieu-bat-bien.md)
   để xử lý đúng các tập chưa thể đối chiếu, không tự thêm ngoại lệ cho xanh.
7. **Cập nhật tài liệu sở hữu và đường trỏ trong task được giao.** File lát
   giữ ý định và ánh xạ, sổ migration giữ thứ tự và đường lùi; mục lục và
   bảng owner phải dẫn tới nơi mới nếu có owner mới. Dữ liệu mồi chỉ thêm
   khi có nguồn. Mở rộng scenario khi yêu cầu mới cần một chuỗi nhiều lát.
8. **Chạy các cổng đúng phạm vi rồi đưa bằng chứng để duyệt.** So tên bảng
   bằng `check-schema-names`; dựng database kiểm bằng `db-check`; kiểm mã
   đối chiếu và chạy đối chiếu dữ liệu ở môi trường được chọn; cuối cùng
   chạy `gate`. Đọc cả `NOTE` và `SKIP`, không gọi phần chưa chạy là đã đạt.

### S8 — Cổng của công thức thêm bảng

```mermaid
flowchart TB
    question["Câu hỏi nghiệp vụ cần đọc lại"]
    owner["Tìm YC, I và tầng bảo vệ ở owner"]
    missing["Chưa có lời hoặc chưa đủ quyền quyết<br/>Gửi người quyết định, chưa dựng phần phụ thuộc"]
    design["Thiết kế bảng, khóa, kiểu và giao dịch<br/>docs/product/2-db/01-quy-uoc-du-lieu.md<br/>docs/product/2-db/10-quy-uoc-code.md"]
    review["Thiết kế được duyệt trong task thay đổi DB"]
    migration["Thêm cặp up và down ở cuối dãy<br/>db/migrations/"]
    evidence["Test đi qua và từ chối<br/>db/tests/<br/>Query và proof lỗi cài<br/>db/reconcile/<br/>db/reconcile/proof/"]
    docs["Cập nhật file lát, sổ migration và đường trỏ<br/>docs/product/2-db/07-thu-tu-migration.md"]
    names["scripts/check-schema-names.sh<br/>So tên bảng hai phía"]
    dbcheck["scripts/db-check.sh<br/>Dựng riêng, lùi, test, mồi, proof và scenario"]
    codes["scripts/reconcile.sh --codes<br/>Đối chiếu danh sách mã"]
    reconcile["scripts/reconcile.sh<br/>Chọn đúng môi trường cần đối chiếu<br/>Query ra tập rỗng"]
    gate["scripts/gate.sh<br/>Đọc cả PASS, NOTE và SKIP"]
    fix["Đỏ: đọc nguyên nhân và sửa đúng owner trong scope<br/>Chạy lại phần kiểm bị tác động"]
    handoff["Diff cùng bằng chứng để người duyệt kiểm"]
    question --> owner
    owner --> missing
    owner --> design
    design --> review
    review --> migration
    migration --> evidence
    evidence --> docs
    docs --> names
    names --> dbcheck
    dbcheck --> codes
    codes --> reconcile
    reconcile --> gate
    gate --> handoff
    names --> fix
    dbcheck --> fix
    codes --> fix
    reconcile --> fix
    gate --> fix
    fix --> design
```

Nhánh đỏ không có nghĩa cứ sửa query cho hết dòng: phải tìm dữ liệu, luật,
lược đồ hay chính phép kiểm nào sai. **Gate 1e chỉ so tên bảng** theo các
hình mà header [check-schema-names.sh](../../../scripts/check-schema-names.sh)
nhận, không chứng minh cột và sơ đồ trong bài riêng này đúng.
`db-check` chạy đối chiếu trên database kiểm; chạy `reconcile` trên database
làm việc lại trả lời câu hỏi về dữ liệu ở database đó. `gate` có thể bỏ qua
build và test trong lượt chỉ sửa tài liệu. Đó là ba phạm vi bằng chứng khác nhau.

## 6. Những lỗi người mới dễ mắc và chỗ repo chặn

Bảng này đối chiếu lỗi kỹ thuật với nguồn và phép chặn thật. Nó không thay
lời luật trong các owner được dẫn.

| Lỗi khi thiết kế hoặc đọc dữ liệu | Chỗ tra và kiểm trong repo |
|---|---|
| Tính lại một dòng đơn cũ bằng giá menu hiện tại. | Luật **I-009** ở [bất biến](../../../quality/invariants.md); bản chụp trong [migration menu](../../../db/migrations/20260927140000_menu_gia.up.sql); test [đổi menu rồi đọc lại](../../../db/tests/i009_snapshot_survives_menu_change.sql). Các ràng buộc không tự cấm mọi câu `SELECT` sai. |
| Dùng `created_at::date` như ngày bán trong mọi phép cộng. | Nghĩa của mốc ở [owner ngày bán](../../product/1-system-design/02-thoi-gian-ngay-ban.md), **QD-31** và **QD-33** ở [quy ước dữ liệu](../../product/2-db/01-quy-uoc-du-lieu.md). [Migration ngày bán](../../../db/migrations/20261120110000_ngay_ban_khop_moc.up.sql) thêm CHECK trên bốn bảng tiền; [test ngày bán](../../../db/tests/qd31_sale_date_matches_booked_at.sql) thử chúng. Phạm vi CHECK này không phải mọi bảng có cột ngày. |
| Xóa cứng một dòng để sửa nhầm. | **QD-50**, **QD-51** ở [quy ước dữ liệu](../../product/2-db/01-quy-uoc-du-lieu.md), vai và quyền ở **QC-03** trong [quy ước code](../../product/2-db/10-quy-uoc-code.md). [Test khoản chi](../../../db/tests/t248_expense_items_soft_delete.sql) kiểm dấu xóa và quyền. Không suy rằng mọi bảng đều có `deleted_at`. |
| Sửa trực tiếp file migration đã commit. | **QC-05** trong [quy ước code](../../product/2-db/10-quy-uoc-code.md) và [sổ migration §1](../../product/2-db/07-thu-tu-migration.md) yêu cầu bước mới ở cuối. Review diff và lịch sử là chỗ kiểm việc này; Gate 1e một mình không chứng minh lịch sử migration không bị sửa. |
| Thấy `INSERT` thành công rồi coi dữ liệu đã hợp lệ. | Chuỗi FK hoãn trong [migration menu](../../../db/migrations/20260927140000_menu_gia.up.sql) và S5. [Test bản chụp](../../../db/tests/i009_snapshot_survives_menu_change.sql) thử phần thiếu; phải xét kết quả cả giao dịch. |
| Dùng `CHECK status IN (...)` như bộ kiểm mọi chuyển trạng thái. | [Lát bán hàng §3](../../product/2-db/02-luoc-do-ban-hang.md) nêu giới hạn; **I-016** ở [bất biến](../../../quality/invariants.md), [test trạng thái](../../../db/tests/i016_status_outside_lifecycle.sql) và [query i016](../../../db/reconcile/i016.sql) là các dấu để lần tiếp. |
| Cho rằng có hai FK riêng là đã giữ quan hệ cùng chủ hoặc cùng loại. | FK ghép của [migration lõi](../../../db/migrations/20260927120000_ban_hang_loi.up.sql), [migration khoản con](../../../db/migrations/20261024140000_khoan_chi_chi_tiet.up.sql) và [test gộp kho](../../../db/tests/kc02_supply_expense_link.sql) có ví dụ cụ thể. |
| Thấy đối chiếu rỗng trên bảng rỗng rồi dừng. | [Bộ đối chiếu §3](../../product/2-db/09-doi-chieu-bat-bien.md) và [proof](../../../db/reconcile/proof/) dùng ngày mẫu có dữ liệu và lỗi cài. Một phép kiểm cần từng biết báo lỗi đúng chỗ. |
| Ghi một tổng bằng tay bên cạnh các dòng chi tiết mà không có lý do đã duyệt. | **QD-22** ở [quy ước dữ liệu](../../product/2-db/01-quy-uoc-du-lieu.md); ý định **I-019** ở [lát sản xuất](../../product/2-db/05-luoc-do-san-xuat.md), **I-026** ở [lát nguyên liệu](../../product/2-db/12-luoc-do-nguyen-lieu.md). [Test tổng nguyên liệu](../../../db/tests/i026_supply_totals_from_day_entries.sql) kiểm phép đọc từ chi tiết. |
| Chạy `force` theo con số lỗi in ra mà không xem schema. | [Sổ migration §3](../../product/2-db/07-thu-tu-migration.md) phân biệt lỗi `up` và lỗi `down`. Header [db-check](../../../scripts/db-check.sh) mô tả phép thử khóa chặn và gỡ `dirty`. |

## 7. Bài tập cuối bài và gợi ý tự đối chiếu

### Bài 1. Vì sao số bước lớn hơn lại làm trước?

Hãy tự vẽ lại đoạn P2-03, P2-12 và năm lát mà không nhìn S1. Sau đó thêm
các cạnh riêng của P2-06, P2-07, P2-08. Nếu chỉ vẽ một chuỗi từ 01 tới 14,
bạn đã lẫn mã định danh với lịch chạy.

**Gợi ý đáp án.** So đúng cột phụ thuộc ở
[kế hoạch §6](../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md) và
**ADR-053** trong [sổ quyết định](../../decisions.md). P2-12 cho DBMS và
công cụ để năm lát có thể đưa ra lời từ chối thật. Cần phân biệt tiếp với
phụ thuộc file ở [sổ migration §1](../../product/2-db/07-thu-tu-migration.md).

### Bài 2. Một dòng món khai nhiều thành phần nhưng ghi thiếu

Giả sử giao dịch đã ghi `order_line.component_count` là 2 nhưng chỉ thêm
bản chụp ở vị trí 1. Chưa cần chạy SQL: hãy chỉ ra tên khóa sẽ khiến lần
chốt không thành công, và giải thích tại sao `INSERT` dòng đơn có thể đã qua.
Các số ở đây là dữ liệu giả định cho bài tập, không là cấu tạo món thật của quán.

**Gợi ý đáp án.** `order_line_last_component_fkey` đòi vị trí cuối; xem
[migration menu](../../../db/migrations/20260927140000_menu_gia.up.sql).
Hai FK hoãn trên bảng thành phần giữ bản soi số lượng và chuỗi vị trí.
Đọc [test I-009](../../../db/tests/i009_snapshot_survives_menu_change.sql)
để xem cách buộc kiểm ràng buộc khi thử một trường hợp sai.

### Bài 3. Vết có đủ cột thì đã đủ tin chưa?

Một query tìm vết có lý do trắng trả rỗng. Bạn có thể kết luận mọi lần sửa
đều có vết không? Hãy tìm một file chứng minh query biết kêu và một dòng
nguồn nói rõ điều nó không thể phát hiện.

**Gợi ý đáp án.** Không thể kết luận rộng như vậy. Mở
[proof i018_1.sql](../../../db/reconcile/proof/i018_1.sql), rồi đọc header
[i018.sql](../../../db/reconcile/i018.sql). Test trigger và chế độ nghiêm
kiểm đường ghi; query này đọc vết đã tồn tại. Xem S2 để phân biệt hai bằng chứng.

### Bài 4. Có nên thêm giá vào một dòng yêu thích?

So `customer_favourite_line` với `order_line`: cả hai đều chỉ món, nhưng
chỉ một bên có các cột chụp giá. Hãy tìm quyết định giải thích khác biệt
trước khi đề xuất thêm cột cho đồng bộ hình dạng.

**Gợi ý đáp án.** Đọc [lát yêu thích](../../product/2-db/29-luoc-do-yeu-thich.md)
và **ADR-145** trong [sổ quyết định](../../decisions.md), rồi so
[migration yêu thích](../../../db/migrations/20261121090000_yeu_thich.up.sql)
với [migration menu](../../../db/migrations/20260927140000_menu_gia.up.sql).
Mục đích dữ liệu quyết định cần chụp hay tham chiếu; sự giống nhau của tên
cột món không đủ để chọn.

### Bài 5. Đổi tên một khoản con đang nối sổ lượng

Bạn định sửa tên ở một bảng rồi `COMMIT`, sau đó mới sửa bảng bên kia.
Hãy tìm nơi khiến cách ghi ấy có thể bị từ chối, và phác giao dịch phù hợp
mà không phát minh thêm luật đổi tên.

**Gợi ý đáp án.** Xem `expense_item_supply_name_match_check` và constraint
trigger hoãn trong [migration gộp kho](../../../db/migrations/20261122120000_gop_kho_khoan_chi.up.sql).
Đọc [lát 30](../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md) cùng
[test gộp kho](../../../db/tests/kc02_supply_expense_link.sql). Điều cần học
là hai thay đổi phải được xét trong ranh giới giao dịch mà thiết kế nguồn nêu.

### Bài 6. Tự chuẩn bị hồ sơ cho một bảng mới

Chọn một nhu cầu học giả định nhưng chưa viết migration. Ghi nguồn cần hỏi,
phép đọc mong muốn, trạng thái sai cần chặn, khóa và mốc dự kiến, ranh giới
giao dịch, cách lùi không mất dữ liệu, cùng các test và query cần có. Đánh dấu
rõ phần chưa có nguồn để người quyết định xem.

**Gợi ý đáp án.** Hồ sơ đủ để thảo luận khi đi hết S8 mà không lấp chỗ chưa
có luật bằng một cột mặc định. Dùng
[quy ước dữ liệu](../../product/2-db/01-quy-uoc-du-lieu.md),
[quy ước code](../../product/2-db/10-quy-uoc-code.md),
[sổ migration](../../product/2-db/07-thu-tu-migration.md) và
[cổng pha 2](../../product/2-db/11-cong-chat-luong-pha-2.md) để tự chấm.
Bài tập dừng ở đề xuất; việc thay schema thật cần một task và thiết kế được duyệt.
