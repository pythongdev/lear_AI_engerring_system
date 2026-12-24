# Đánh giá `scripts/`: nên giữ, sửa, xoá hay thêm lệnh nào

Viết 2026-12-24 (Claude Code) theo yêu cầu của chủ repo, trên nhánh `P4A-01` ở commit `7574e67d`. Đọc cùng
[báo cáo hệ thống AI](../AI-system/bao-cao-he-thong-ai-2026-12-23.md) và [báo cáo `CLAUDE.md`](../claude.md/danh-gia-claude-md-2026-12-23.md).
Báo cáo này chỉ đánh giá và đề xuất; chưa script nào bị sửa.

## 1. Kết luận

**Giữ cả bộ, sửa sáu chỗ, thêm hai lệnh, không xoá script nào.** Các cổng kiểm bắt được lỗi thật và phần lớn chạy dưới một giây. Chỗ yếu
không nằm ở luật mà ở ba thứ quanh nó: một nhãn báo sai, một cổng chậm không đáng, và rác cũ làm cổng phạm vi gần như mở toang ở thư mục chính.

| Việc | Đề xuất | Mức gấp |
|---|---|---|
| Dọn file scope, worktree, nhánh cũ | Bạn gõ một lệnh đã có sẵn (mục 3.1) | Làm ngay |
| Cổng báo `FAIL` cho phần đã xanh | Sửa `scripts/gate.sh` (3.2) | Cao |
| Cổng đường dẫn mất gần 5 giây mỗi lượt | Viết lại phần đọc file của `scripts/check-links.sh` (3.3) | Cao |
| Không lệnh nào báo thư viện có lỗ hổng | **Thêm** một lệnh quét (5.1) | Cao |
| Repo công khai mà không gì chặn khoá bí mật lọt vào commit | **Thêm** một luật vào hook `pre-commit` (5.2) | Cao |
| `clean-up.sh` bỏ lại 104 worktree và 43 file scope | Nới hai điều kiện (3.4) | Vừa |
| `brief.sh` có lúc sát hạn 20 giây | Đọc file scope một lượt (3.5) | Vừa |
| Ba lỗi nhỏ | Sửa kèm việc khác (3.6) | Thấp |

## 2. Đang có gì, và cái nào có ích

Thư mục có 26 script, 25 file test và 3 hook git. Tổng số dòng tăng từ 4.900 (1/10) lên 13.800 (24/12); gần một nửa là test. Mức này lớn
nhưng chưa đáng lo, vì hầu như script nào cũng có test riêng.

Tôi đọc nhật ký các phiên Claude từ 23/11 tới 24/12 để xem cổng nào từng báo đỏ. Cột *lần đỏ* đếm trên khoảng 800 bản in của `gate.sh`.

| Cổng | Kiểm gì | Lần đỏ | Thời gian | Đánh giá |
|---|---|---:|---:|---|
| Gate 1 | build và test | 264 | tới vài phút | Giữ |
| Gate 1b | đường dẫn trong tài liệu | 130 | 4,8 giây | Giữ, làm nhanh lên |
| Gate 3 | file nằm trong phạm vi việc | 78 | 1,5 giây | Giữ, dọn rác |
| Gate 1g | hợp đồng API khớp code | 53 | 0,2 giây | Giữ |
| Gate 1c | một mã, hai trạng thái | 33 | 1,5 giây | Giữ |
| Gate 1f | mỗi ô dữ liệu một cửa ghi | 17 | 0,3 giây | Giữ |
| Gate 1e | tên bảng khớp migration | 4 | 0,1 giây | Giữ |
| Gate 1h | Gin chỉ ở biên HTTP | 1 | 0,3 giây | Giữ, gần như miễn phí |
| Gate 1i | bất biến có câu đối chiếu | 0 | 0,4 giây | Giữ, vì canh tiền và dữ liệu |
| Gate 1d | tài liệu pha trước không lấn pha sau | **0** | 0,1 giây | Xem mục 4 |
| Gate 7 | lượt có giao khối commit | 1 | — | Giữ, đo lại sau một tháng |

Gate 7 ít kêu có lý do: tới 15/12 hook thường bị cắt trước khi chạy tới nó, và nay Claude tự commit nên ít khi còn việc để nhắc.

Việc sửa cổng ở `T-536` có kết quả rõ: thời gian chờ cuối mỗi lượt giảm từ khoảng 48 giây xuống 10 giây, và từ 17/12 không còn lần kiểm cuối lượt nào bị cắt.
`T-552` cũng vừa đưa sổ việc từ 564 KB về 128 KB.

## 3. Nên sửa

### 3.1 File scope cũ làm Gate 3 gần như mở ở thư mục chính

**Vấn đề.** Gate 3 cho sửa một file nếu *bất kỳ* file scope còn hiệu lực nào cho phép. Thư mục chính còn 89 file scope của những việc không có
dòng nào trong sổ, cũ nhất từ tháng 9, và chúng vẫn được tính. Trong 612 file Gate 3 đang cho sửa, **599 file chỉ được phép nhờ đám scope cũ này**.

**Ảnh hưởng.** Một phiên sửa nhầm vào các file ấy thì cổng vẫn xanh. Worktree riêng không bị, vì mỗi worktree bắt đầu với thư mục scope trống.
Đám scope này còn làm `brief.sh` chậm và làm bản in của Gate 3 dài thêm một dòng gần trăm mã.

**Cách sửa.** Bạn chạy `./scripts/clean-up.sh --apply`, đọc danh sách rồi gõ `XOA`. Hôm nay nó dọn được 57 worktree, 74 nhánh và 242 file scope,
trong đó có 83 trên 89 file kể trên. Để rác không quay lại, sửa `scripts/check-scope.sh`: scope không có dòng trong sổ chỉ được tính trong 7 ngày.

### 3.2 Cổng ghi `FAIL` cho phần đã xanh

**Vấn đề.** Khi backend xanh mà database đỏ, `gate.sh` in cả hai là `FAIL`. Tôi dựng lại được:

```text
FAIL  Gate 1   be-check — mọi test backend đều đạt (42/42 gói)
FAIL  Gate 1   db-check — 2 ca đỏ
```

**Nguyên nhân.** [Dòng 135 của `gate.sh`](../../../../scripts/gate.sh#L135) gắn nhãn theo mã thoát chung của `verify.sh`, không theo kết quả từng phần.

**Ảnh hưởng.** Nhật ký có khoảng 44 bản in như vậy. AI hoặc người đọc sẽ đi tìm lỗi ở phần không hỏng.

**Cách sửa.** Với Gate 1, phần nào tự báo đạt thì giữ `PASS`, miễn là có ít nhất một phần khác báo đỏ. Không phần nào báo đỏ mà vẫn thoát lỗi thì giữ cách cũ.

### 3.3 Cổng đường dẫn chậm và nuôi một danh sách miễn trừ quá dài

**Vấn đề.** `check-links.sh` mất 4,5 tới 5,1 giây và chạy ở *mọi* lượt, tức gần nửa thời gian chờ cuối lượt hiện nay. Có lượt máy bận nó mất 19 giây.

**Nguyên nhân.** Script đọc từng dòng bằng vòng lặp bash và gọi thêm chương trình khác cho mỗi file trong 353 file tài liệu. Tôi viết thử bản đọc một lượt bằng Perl: **0,17 giây**, cùng kết quả trên
cây hiện tại. Bản thử mới chạy trên cây đang xanh, nên bản thật phải qua đủ `check-links.test.sh`.

**Danh sách miễn trừ.** 258 trên 266 dòng của `scripts/check-links.ignore` là đường dẫn chết trong `docs/private/`, chủ yếu ở các trang mục lục chép
từ dự án cũ. Riêng `docs/private/fe/PAGES_INDEX.md` chiếm 168 dòng, và chú thích ghi là gỡ khi pha 4 quyết xong. Mười một bước FE admin đã xong, nên
nay quyết được: bỏ năm file mục lục ấy thì danh sách còn 20 dòng. Khi bỏ phải sửa luôn hai tài liệu còn nhắc `PAGES_INDEX.md`: sổ quyết định và kế hoạch FE ở `master_plan/`. Không nên miễn cả `docs/private/`, vì cổng vẫn bắt được lỗi thật ở đó.

### 3.4 `clean-up.sh` bỏ lại hai nhóm lẽ ra dọn được

- **104 worktree** còn thay đổi chưa commit, nhưng script đã xác nhận mọi nội dung ấy có sẵn trong lịch sử. Nó chỉ gợi ý gõ tay từng lệnh, và không ai gõ 104
  lệnh. Nên thêm một lựa chọn riêng cho nhóm này, vẫn in danh sách và hỏi lại trước khi xoá.
- **43 file scope** của việc đã tick bị giữ vì không commit nào mang mã. `T-552` đã chữa đúng chỗ này cho `archive-done.sh`: dòng tick đã nằm trong
  commit là đủ. `clean-up.sh` nên dùng cùng luật.

Còn **102 worktree** có nội dung chưa ở đâu khác. Đó là việc cần người xem, script giữ lại là đúng. Đĩa đang đầy 94 %, còn 27 GB.

### 3.5 `brief.sh` có lúc sát hạn

Bình thường brief mất khoảng 4 giây, nhưng có lần 19,2 giây trong khi hạn là 20. Quá hạn thì phiên mở ra mà không có tóm tắt; ngày 24/12 đã có một lần hook này bị huỷ, tôi chưa rõ vì sao. Khoảng 3,3 trong 3,9 giây
là vòng lặp [đọc từng file scope](../../../../scripts/brief.sh#L158), gọi bốn năm chương trình cho mỗi file. Dọn ở mục 3.1 đã giảm phần lớn; đọc
gộp một lượt thì hết hẳn.

### 3.6 Lỗi nhỏ, sửa kèm khi có dịp

| Chỗ | Lỗi | Sửa |
|---|---|---|
| [`commands.md` dòng 16](../../../../.claude/commands/commands.md#L16) | Lệnh `/commands` in hai dòng `"command": "\"` thay vì tên hook, vì mẫu tìm dừng ở dấu nháy đầu tiên | In cả dòng có `"command":` |
| [Hook `commit-msg` dòng 71](../../../../scripts/hooks/commit-msg#L71) | `T-507: sua` bị từ chối nhưng `QLN-07: sua` lọt, vì chỉ mã `T-` được bỏ ra trước khi đếm chữ | Bỏ mọi mã dạng `<CHỮ>-<số>:` |
| `session-stats.sh` | Tên các lane viết cứng, nên lane mới bị xếp vào *câu khác* | Nhận mọi mã có dạng chữ, gạch, số |

`db-check.sh` dài 1.001 dòng, là script lớn nhất, và có 10 khối gần giống nhau, mỗi khối cho một migration. Gộp chúng thành một bảng thì dễ đọc hơn, nhưng
script đang đúng và số khối không tăng từ giữa tháng 11, nên không gấp.

## 4. Xoá gì

**Không script nào nên xoá hôm nay.** Hai ứng viên tôi đã xét:

- **Gate 1d** (`check-phase-boundary.sh`) không đỏ lần nào trong một tháng qua, và 482 trên 809 lần là bỏ qua vì không có gì để kiểm. Các pha nó canh đã viết xong.
  Nhưng nó chỉ tốn 0,1 giây, nên hãy quyết lúc mở pha 5 (`T-109`): hoặc dạy nó canh pha 5, hoặc bỏ cả script lẫn test.
- **Bước *Node* trong `verify.sh`** chờ một file `package.json` ở gốc repo, mà file ấy chưa từng có trong lịch sử git. Đây là vài dòng chết, xoá khi sửa file này lần tới.

Hai thứ trông như thừa nhưng nên giữ: `work/scope.txt` được giữ có chủ ý để tài liệu cũ vẫn mở được, và `make dev-stop` chỉ là tên thứ hai của `make stop-dev`.

## 5. Thêm gì

### 5.1 Lệnh quét lỗ hổng thư viện

Trong hai ngày 23 và 24/12, quét tay tìm ra 15 lỗ hổng ở backend (`T-534`) và 24 ở frontend (`T-550`). Tháng 11, một khuyến cáo bảo mật của Next.js còn làm cổng đỏ
thất thường ([F-076](../../../../work/findings.md#L5098)). Cả ba lần đều không có lệnh nào báo trước.

Nên thêm `vuln-check.sh`: chạy `govulncheck` cho `be/` và `npm audit` cho `fe/`, chỉ báo đỏ với lỗ hổng mà code hoặc bản chạy thật dùng tới. Không đưa vào
`gate.sh`, vì kết quả đổi theo ngày dù code không đổi. Chỗ hợp là lịch chạy hằng tuần trên GitHub, sau khi `T-539` nhập.

### 5.2 Chặn khoá bí mật ngay lúc commit

Repo trên GitHub đang **công khai**, mà không hook nào nhìn vào nội dung file. Tôi quét các file đang được theo dõi theo bảy mẫu khoá phổ biến và không thấy khoá nào,
nên đây là phòng ngừa. Nên thêm một luật vào `pre-commit`: từ chối file `.env`, file khoá riêng, và dòng thêm mới khớp mẫu khoá.

**Điều cần biết kèm theo:** `docs/private/` có 568 file đã đẩy lên GitHub, nên thư mục mang tên *private* này không riêng tư, kể cả các báo cáo ở đây.

### 5.3 Đã có việc mở, đừng mở thêm

| Việc | Lấp chỗ nào |
|---|---|
| `T-547` | Đổi giá quán mà cổng vẫn nói đã kiểm; việc này mới có ở nhánh `T-539`, chờ nhập |
| [T-539](../../../../work/backlog.md#L309) | Chạy bộ kiểm trên máy của GitHub mỗi lần đẩy code |
| [T-540](../../../../work/backlog.md#L333) | Lệnh chạy vài luồng bán hàng bằng trình duyệt |
| `T-109` (pha 5) | Lệnh sao lưu và phục hồi database; bản mẫu ở [trien-khai-mau](../code-system/trien-khai-mau/) |

Ngoài những thứ trên, tôi khuyên **không thêm cổng mới**. Mỗi cổng kéo theo một file test và thời gian chờ ở mọi lượt.

## 6. Thứ tự làm

1. **Bạn** chạy `./scripts/clean-up.sh --apply`. Xong khi `./scripts/check-scope.sh --list` còn dưới 70 dòng (nay là 303).
2. Nhập `T-547` rồi `T-539` trước, vì hai nhánh này đang sửa `gate.sh`, `verify.sh` và `gate-stamp.sh`.
3. Một việc L1 cho 3.2 và 3.3. Xong khi có test cho ca *một phần xanh, một phần đỏ*, và Gate 1b chạy dưới 1 giây.
4. Một việc L1 cho 5.1 và 5.2.
5. Một việc L1 cho 3.4, 3.5 và luật 7 ngày ở 3.1. Các lỗi ở 3.6 sửa kèm.

## 7. Bạn cần quyết

1. **Repo có nên tiếp tục công khai không?** Tôi khuyên chuyển sang riêng tư nếu `docs/private/` có thứ bạn không muốn người lạ đọc. Khi ấy GitHub Actions
   dùng hạn mức phút theo gói của bạn, nên cần xem lại `T-539`.
2. **Bỏ năm file mục lục chép từ dự án cũ trong `docs/private/fe/` không?** Tôi khuyên bỏ, vì việc cần tới chúng đã xong.

## 8. Giới hạn của các con số

- Nhật ký chỉ có phiên Claude trên máy này trong một tháng, không có phiên Codex. Một lỗi được chạy lại nhiều lần thì đếm nhiều lần, nên *lần đỏ* không phải số lỗi khác nhau.
- *Không đỏ* không có nghĩa là vô ích: AI có thể làm đúng vì biết có cổng.
- Con số 10 giây mỗi lượt dựa trên 15 lượt của riêng ngày 24/12.
- Thời gian đo trên máy đang có phiên khác chạy. Tôi không chạy lại bộ kiểm backend và database, mà dựa vào dấu đã kiểm của chúng.
