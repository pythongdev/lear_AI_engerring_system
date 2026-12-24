# Báo cáo: hệ thống làm việc cùng AI đang vận hành thế nào

Viết 2026-12-23 (Claude Code) theo yêu cầu của chủ repo. Số đo lấy trong ngày, trên nhánh `P4A-01` ở commit
`22bc86d2`. Báo cáo chỉ nhận xét và đề xuất: chưa bản sửa nào trong đây được áp dụng. Chỗ nào lệch với
[CLAUDE.md](../../../../CLAUDE.md) thì `CLAUDE.md` đúng.

## 1. Tóm tắt

Hệ thống này **mạnh ở cách thiết kế và yếu ở cách vận hành**. Mỗi dữ kiện có một chỗ ở duy nhất, AI hỏi lại thay vì tự
bịa luật của quán, và lỗi lặp lại thì được biến thành phép kiểm tự động. Nhờ vậy, sau 117 ngày và 1.090 commit, máy vẫn
đối chiếu khớp 88 bảng dữ liệu, 228 đường gọi API và 176 chỗ ghi dữ liệu. Nhưng hệ thống không biết khi nào chính nó
hỏng, và nó chỉ biết thêm vào chứ chưa biết bớt đi.

Bốn điều đáng lo nhất:

1. **Cổng kiểm tự động gần như tắt trong hơn hai tuần mà không nơi nào ghi lại.** Từ 30/11 tới chiều 15/12, 639 trên 685
   lần chạy bị cắt ngang ở giây 180, còn lượt làm việc của AI vẫn kết thúc bình thường. Nay cổng đã chạy lại, nhưng
   nguyên nhân còn nguyên (mục 4.1).
2. **Cổng báo xanh không có nghĩa là test đã chạy.** Từ chiều 15/12, 169 trên 174 lần báo xanh không chạy test nào của
   backend, frontend hay database. Chạy cổng ngay sau khi commit hay nhập nhánh cũng cho kết quả như vậy (mục 4.2).
3. **Chưa có ai dùng thật.** Bốn trang đã được làm lại tới vòng hai, vòng ba, trong khi hệ thống chưa chạy ở quán ngày
   nào (mục 4.3).
4. **Mọi thứ nằm trên một máy sắp đầy đĩa.** Máy còn khoảng 14 GB trống, chưa đặt Time Machine, và 44 commit gần nhất
   chưa có trên GitHub (mục 4.4).

Nếu chỉ làm năm việc, nên theo thứ tự này (chi tiết ở mục 6, bảng chấm từng mặt ở mục 5):

1. Đẩy code lên GitHub, rồi giải phóng đĩa (bước 1 và 2).
2. Dọn sổ việc bằng công cụ đã có sẵn, và áp ba sửa nhỏ cho cổng nhanh lại (bước 3 và 4).
3. Để cổng luôn nói rõ phần nào nó chưa kiểm, và gắn kết quả kiểm vào nội dung code (bước 5 và 6).
4. Cho GitHub chạy lại cùng bộ kiểm mỗi khi đẩy code (bước 7).
5. Cho quán dùng thử một luồng hẹp trước khi làm lại thêm trang nào (câu 13).

## 2. Hệ thống đang vận hành thế nào

### 2.1 Ai làm gì

Chủ repo quyết luật nghiệp vụ, chọn việc, và là người duy nhất được xoá hay đẩy code lên GitHub. Claude dẫn: viết tiêu chí
nghiệm thu, chia việc, duyệt rồi commit. Codex viết code theo phiếu việc trong thư mục riêng, không commit và không quyết
nghiệp vụ ([ADR-054](../../../decisions.md)). Gemini thỉnh thoảng nhận việc phụ. Từ giữa tháng 12 Codex hết hạn mức (tới
2027-01-10), nên phần lớn việc do Claude vừa làm vừa tự kiểm.

### 2.2 Một việc đi từ đầu tới cuối

```mermaid
flowchart LR
  A["Ghi sổ việc:<br/>tiêu chí,<br/>file được sửa"] --> B["Làm trong<br/>worktree riêng"]
  B --> C{"Cổng<br/>kiểm"}
  C -->|đỏ| B
  C -->|xanh| D["Commit,<br/>ba hook git"]
  D --> E["Nhập về P4A-01,<br/>bàn giao"]
  E -.->|"phiên sau đọc lại"| A
```

Mỗi việc bắt đầu từ một yêu cầu của chủ repo rồi đi theo vòng trên. Worktree là một bản làm việc riêng của repo trên một nhánh
riêng, để các phiên AI không giẫm lên file của nhau. Thủ tục nhiều hay ít tuỳ mức rủi ro: sửa chữ (L0) chỉ cần cổng xanh; đổi
hành vi (L1) phải ghi sổ việc và tiêu chí trước; L2 phải có thêm test hồi quy; L3 phải được duyệt thiết kế trước khi viết
code.

### 2.3 Các lớp gác

| Lớp | Chạy lúc nào | Kiểm gì |
|---|---|---|
| Cổng kiểm, `scripts/gate.sh` | mỗi khi AI kết thúc một lượt, hoặc khi gõ tay | 11 bước: phạm vi file, đường dẫn, tên bảng, hợp đồng API, rồi build và test |
| Ba hook của git, `scripts/hooks/` | lúc commit | file thuộc đúng một việc, tiêu đề nói được điều gì, dọn sau commit |
| Danh sách lệnh cấm, `.claude/settings.json` | trước mỗi lệnh của Claude | xoá và đẩy code |
| Duyệt, `quality/review-gate.md` | trước khi nhập | một AI khác hoặc chủ repo đọc thay đổi theo tiêu chí |

### 2.4 Trí nhớ giữa các phiên

AI không nhớ gì giữa hai phiên. Vì vậy đầu mỗi phiên `scripts/brief.sh` in ra tình trạng hôm nay trong khoảng 8 KB: việc
đang làm, câu hỏi còn mở, quyết định mới, commit gần đây. Mọi thứ khác nằm trong tài liệu, mỗi loại một file.

### 2.5 Vài con số

| Thứ được đếm | Số |
|---|---|
| Thời gian | 117 ngày, 1.090 commit, riêng tháng 12 có 469 |
| Sản phẩm | 71 migration, 88 bảng, 228 đường gọi API, 42 trang |
| Test | 582 hàm test Go, khoảng 1.300 ca test giao diện, 0 kịch bản bấm thử bằng trình duyệt trong repo |
| Bộ gác | 22 script, kèm 21 file test cho chính các script ấy |
| Trí nhớ | 177 quyết định, 153 câu hỏi nghiệp vụ (còn mở 6), 90 finding (còn mở 3, chưa kể hai mục ghi cùng báo cáo này) |
| Phiên Claude từ 22/11 | 156 phiên, 1.222 lời nhắc của chủ repo |

## 3. Điểm mạnh

**Mỗi dữ kiện một chỗ, và máy đối chiếu được.** Bảng ở `CLAUDE.md` mục 2 nói rõ file nào giữ sự thật nào. Các cổng so tài
liệu với migration, hợp đồng API với code, và cửa ghi dữ liệu với bảng quyền; hôm nay cả ba đều khớp hoàn toàn. Nhờ vậy
nhiều phiên AI làm song song mà tài liệu và code ít khi nói trái nhau.

**AI không bịa luật của quán.** Chỗ nào chưa rõ thì thành một câu hỏi có mã. Đã có 153 câu như thế, nay còn 6 câu mở.

**Lỗi lặp lại thì thành cơ chế.** Finding là sổ ghi lỗi có khả năng tái diễn. Trong 90 mục, 87 đã đóng, và ít nhất 45 có cách
chữa là script, hook hoặc test chứ không phải lời dặn (đếm theo chữ trong sổ).

**Commit nói thật.** Trong 329 commit từ 9/12, 296 ghi rõ đã kiểm gì, và 37 tự khai cổng đang đỏ hoặc mới kiểm một phần.
Tôi không thấy lần nào AI dùng `--no-verify` để lách hook.

**Kiểm kỹ ở chỗ có tiền và dữ liệu.** Trong 50 bất biến nghiệp vụ, 44 có câu đối chiếu chạy thẳng trên database, và 6 còn
lại là luật về hành vi, được giữ bằng test.

**Biết tự sửa khi có số đo.** Bản đánh giá 11/11 chỉ ra tóm tắt đầu phiên nặng 141 KB và không tới được phiên. Nay nó còn
8 KB và tới đủ. Phần lớn nhóm test lúc xanh lúc đỏ cũng đã được chữa ở gốc, bằng cách cho mỗi gói test một database riêng.

## 4. Điểm yếu, xếp theo mức ảnh hưởng

### 4.1 Cổng kiểm có thể tắt trong im lặng

**Vấn đề.** Cổng chạy tự động khi AI kết thúc một lượt, với hạn 180 giây. Quá hạn thì Claude Code cắt nó, và lượt vẫn kết
thúc bình thường (`F-091`). Bảng dưới đếm từ nhật ký 156 phiên:

| Khoảng thời gian | Bị cắt | Báo đỏ | Báo xanh | Hook lỗi |
|---|---:|---:|---:|---:|
| 22/11 – 29/11 | 64 | 20 | 18 | 2 |
| 30/11 – 15/12, 16:30 | **639** | 36 | **0** | 10 |
| 15/12 – 23/12 | 10 | 55 | 174 | 0 |

**Nguyên nhân.** Cổng chấm mọi thay đổi chưa commit trong thư mục chính, bất kể của phiên nào. Một file test backend sửa dở
(`be/internal/combo/combo_test.go`) nằm lại đó từ 25/11 tới 15/12, nên mọi lượt của mọi phiên đều phải chạy trọn bộ kiểm
backend, thường mất 266 giây. Cổng sống lại chỉ vì lần nhập nhánh ngày 15/12 làm thư mục chính sạch.

**Ảnh hưởng.** Trong quãng giữa có 155 lượt sửa file mà không lần nào bộ cổng chạy xong: bản tự động bị cắt, bản gõ tay thì
không được gọi. Từ 12/11, phần *Còn lại* của việc `T-324` đã ghi rằng bộ kiểm backend dài hơn hạn của hook, nhưng việc ấy
đóng rồi nên lời cảnh báo không hiện ở đầu phiên nào. Lần tới có ai để dở một file trong `be/` hay `db/` ở thư mục chính,
chuyện này sẽ lặp lại: hôm nay bộ kiểm backend vẫn mất 324 giây, bộ kiểm database 539 giây.

**Nên sửa.** Cho cổng tự dừng trước hạn và báo *"chưa kiểm xong"* thay vì để bị cắt. Điều còn sót lại của một việc đã đóng
thì phải ghi thành finding hoặc việc mới, để phiên sau thấy được. Cách sửa tận gốc nằm ở mục 4.2.

### 4.2 Cổng xanh không có nghĩa là test đã chạy

**Vấn đề.** Từ chiều 15/12, 169 trên 174 lần cổng tự động báo xanh chỉ biên dịch và soi luật viết code, không chạy test nào của
backend, frontend hay database (`F-092`). Lúc commit cũng còn hở: trong 384 lệnh commit từ 9/12, 59 % có cổng
xanh ngay trước đó, 18 % chưa kiểm lại từ commit trước, và 10 % được commit khi lần chạy gần nhất đang đỏ, phần lớn do code
dở của phiên khác. Số còn lại chỉ chạy vài phép kiểm riêng.

**Nguyên nhân.** Cổng chỉ chạy test cho phần có thay đổi *chưa commit*. Việc nay làm ở worktree riêng còn cổng tự động chấm thư
mục chính, nên nó không thấy phần nào đổi. Luật có dặn người nhập nhánh chạy lại cổng, nhưng nhập xong thì cây đã sạch, nên
cổng lại bỏ qua test và vẫn báo xanh.

**Ảnh hưởng.** Nhánh chung có thể hỏng mà việc vẫn trôi tiếp. Một lỗi quy ước ở commit `1abe829c` (việc VH-24) nằm từ 11/12 tới
14/12, và năm commit của việc khác phải khai cổng đỏ vì nó. Tháng trước, bộ kiểm database đỏ sáu ngày trên bản đã commit mà
không ai thấy ([F-080](../../../../work/findings.md)). Ngay sáng nay cũng có một ca nhỏ: lúc một phiên chạy cổng, file mới của nó
chưa được git theo dõi nên cổng chỉ nhắc; commit `b38373d3` xong thì cổng đỏ cho mọi phiên, và tôi đã sửa ở `081bf96a`.

**Nên sửa.** Gắn kết quả kiểm vào **nội dung code** thay vì vào lượt làm việc. Mỗi lần test xanh, cổng ghi lại mã băm của `be/`,
`db/`, `fe/`. Lần sau nội dung giống hệt thì khỏi chạy lại; khác thì cổng nói rõ phần nào chưa kiểm, và hook commit từ chối.
Tôi đã thử phần tính mã băm: nó mất 0,1 giây cho cả ba thư mục. Trong 60 commit gần nhất trên nhánh chung, ba thư mục này chỉ
có 11 nội dung khác nhau, nên cách ấy vừa chấm được bản đã nhập, vừa bớt nhiều lượt chạy thừa.

### 4.3 Làm nhiều nhưng chưa ai dùng

**Vấn đề.** Hệ thống chưa chạy ở quán ngày nào. Trong khi đó trang Vận hành đã qua hai vòng làm (26 rồi 11 commit), Yêu
thích ba vòng, Nhân viên hai vòng, và Tổng quan đang vào vòng ba với 23 bước.

**Nguyên nhân.** Việc đưa lên máy thật (pha 5, `T-109`) được hoãn có chủ ý từ 28/9. Không có người dùng thì tín hiệu duy nhất
để sửa trang là một bản thiết kế mới.

**Ảnh hưởng.** Không ai biết vòng nào thật sự tốt hơn vòng trước. Chạy thử như người dùng thì lộ ra lỗi mà cổng không thấy. Riêng
buổi thử vòng *khách gọi thêm* ngày 21/12 đã tìm ra hai lỗi: bàn ra đủ bánh vẫn báo còn món (`T-517`), và khách gọi thêm lúc
bàn chờ dọn gặp một câu báo lỗi khó hiểu (`T-518`). Các phiên đã viết 128 file kịch bản bấm thử bằng trình duyệt, nhưng chúng
nằm ngoài repo nên không cổng nào chạy lại.

**Nên sửa.** Cho quán dùng thử một luồng hẹp, ví dụ chỉ bán tại quầy trong một buổi, trước khi mở vòng làm lại kế tiếp. Đưa
ba tới năm kịch bản quan trọng nhất vào repo để chạy lúc nhập nhánh.

### 4.4 Mọi thứ nằm trên một máy sắp đầy đĩa

**Vấn đề.** Ổ đĩa đã đầy 97 %. Repo có 298 worktree (hồi 11/11 là 116), chiếm 98 GB theo lệnh `du`. Máy chưa đặt ổ Time
Machine nào, Desktop không đồng bộ iCloud, và 44 commit chưa đẩy lên GitHub. Nhánh `main` dừng ở 30/8, chậm 1.069 commit.

**Nguyên nhân.** AI không được xoá, còn việc xoá thì không được giao cho ai theo nhịp nào. Mỗi việc để lại một thư mục, một
nhánh và một file scope. Đẩy code cũng chờ chủ repo gõ tay.

**Ảnh hưởng.** Hỏng ổ là mất các commit chưa đẩy, ảnh, nhật ký và trí nhớ riêng của Claude. Đầy ổ thì Docker, bộ kiểm database
và bản dựng giao diện đều hỏng, và cổng đỏ mà không phải do code.

**Nên sửa.** Đẩy code mỗi ngày. Viết một script dọn hằng tuần: script tự tìm worktree đã nhập và sạch, chủ repo chỉ xem danh
sách rồi bấm.

### 4.5 Chỉ biết thêm, không biết bớt

**Vấn đề.** Sổ việc `work/backlog.md` nặng 1,35 MB, gấp đôi hồi 11/11. Mục *đang làm* có 366 dòng nhưng 346 dòng đã xong;
trong 20 dòng còn mở, 18 dòng đã mở từ 37 ngày trở lên. `CLAUDE.md` được rút từ 37 KB xuống 26 KB ngày 6/10 rồi phình lại
đúng 37 KB.

**Nguyên nhân.** Công cụ dọn sổ (`scripts/archive-done.sh`) có từ 11/11 nhưng chỉ in xem trước, và chưa ai chạy thật lần
nào. Cũng chưa có trần kích thước nào được máy canh.

**Ảnh hưởng.** Phần thừa ăn vào hạn mức ở mọi bước. Trung bình mỗi lần gọi, model phải đọc 193 nghìn token, và riêng sổ việc
chiếm 19 % chữ mà AI đọc qua công cụ. File scope cũ cũng làm cổng phạm vi loãng: ở thư mục chính nó chỉ chặn 3 trên 13
đường dẫn lạ tôi thử, còn trong một worktree mới nó chặn đủ 13.

**Nên sửa.** Chạy công cụ dọn sổ, rồi cho nó chạy mỗi lần nhập nhánh. Tôi đã thử trên bản sao: sổ việc còn 0,59 MB. Đặt trần
cho `CLAUDE.md` và để cổng đỏ khi vượt.

### 4.6 Claude đang tự duyệt bài của mình

**Vấn đề.** Cách làm gốc là một AI viết, AI kia duyệt. Nay Codex hết hạn mức và Gemini bị giới hạn theo tuần, nên 49 trên 178
việc từ 9/12 được ghi thẳng là *chưa duyệt độc lập*.

**Nguyên nhân.** `quality/review-gate.md` đã dặn không tự chấm bài của mình và gợi ý dùng một phiên độc lập, nhưng đây là luật tự
giác: bỏ qua thì không có gì nhắc. Cách gọi Gemini cũng chỉ nằm trong trí nhớ riêng của Claude trên máy này, không có trong
`CLAUDE.md`, `AGENTS.md` hay `docs/prompt-guideline.md`.

**Ảnh hưởng.** Cổng bắt được code sai luật, nhưng không bắt được việc hiểu sai yêu cầu. Người viết khó tự thấy loại lỗi ấy.

**Nên sửa.** Khi không có AI thứ hai, mở một phiên Claude mới và chỉ đưa cho nó thay đổi cùng tiêu chí, không đưa lời giải
thích của phiên trước. Việc chạm tiền, dữ liệu hay quyền thì bắt buộc, và hook nên nhắc khi thiếu. Ghi cách dùng Gemini vào
`docs/prompt-guideline.md`.

### 4.7 Hàng rào an toàn mỏng hơn vẻ ngoài

**Vấn đề.** Danh sách lệnh cấm của Claude so theo cách viết ở đầu lệnh, nên cùng một việc xoá mà viết khác đi thì không khớp
mẫu nào. Cấu hình của Codex trong repo (`.codex/config.toml`) cho toàn quyền trên máy và không hỏi, trong khi
`docs/prompt-guideline.md` dặn không bao giờ chạy Codex ở chế độ bỏ cả hỏi lẫn sandbox.

**Nguyên nhân.** Đây là lựa chọn của chủ repo ngày 26/10 để AI khỏi phải hỏi từng lệnh. Nó đổi an toàn lấy tốc độ, trong khi phần
chưa đẩy lên GitHub không có bản sao lưu nào.

**Ảnh hưởng.** Chúng là lời nhắc, không phải bức tường. Ngoài ra `docs/private` (554 file) và một file mật khẩu tài khoản dev đã
lên GitHub; tôi chưa kiểm repo đang để công khai hay riêng tư.

**Nên sửa.** Bảo vệ thứ không lấy lại được bằng bản sao lưu, thay vì kéo dài danh sách cấm. Đưa Codex về mức chỉ ghi trong thư
mục việc; 171 trên 208 lần gọi vừa qua đã tự chọn mức ấy. Vào GitHub xem lại chế độ của repo.

### 4.8 Luật chồng lên luật

**Vấn đề.** `CLAUDE.md` mục 6 giữ bốn câu về commit, câu sau sửa câu trước, và phiên mới phải tự suy ra câu nào còn hiệu lực.
`quality/review-gate.md` tả cổng có 6 bước trong khi thật là 11. Mỗi mã `T-300` và `T-410` đang chỉ hai việc khác nhau; ít
nhất năm mã việc và hai số quyết định khác đã phải đánh lại, vì hai phiên lấy cùng một số.

**Nguyên nhân.** Lời sửa được viết thêm bên cạnh câu cũ thay vì thay câu cũ. Mã việc do từng phiên tự chọn từ bản sao của mình.

**Ảnh hưởng.** Mất công đánh lại mã, và một phiên đọc nhanh có thể theo đúng câu luật đã hết hiệu lực.

**Nên sửa.** Viết lại mục 6 thành luật hiện hành, đưa lịch sử sang `docs/decisions.md`. Chuyển danh sách file sổ việc và lược đồ
ra khỏi mục 2, vì mục này chiếm một phần ba `CLAUDE.md`. Thêm một script nhỏ cấp mã việc, nhìn được mọi nhánh.

## 5. Nhìn từng mặt

| Mặt | Đánh giá | Căn cứ chính |
|---|---|---|
| Luật và nguồn sự thật | Mạnh | mỗi dữ kiện một chỗ, máy đối chiếu khớp |
| Trung thực về nghiệp vụ | Mạnh | 153 câu hỏi được ghi, còn mở 6 |
| Trí nhớ và bàn giao | Mạnh | tóm tắt đầu phiên 8 KB, tới đủ |
| Test từng phần | Mạnh | 582 hàm test Go, khoảng 1.300 ca giao diện |
| Tốc độ ra code | Mạnh | 1.090 commit trong 117 ngày |
| Cổng kiểm tự động | Thiết kế tốt, chạy yếu | 639 trên 685 lần bị cắt; 169 trên 174 lần xanh không chạy test |
| Duyệt chéo | Được, đang hụt | 49 trên 178 việc chưa ai khác duyệt |
| Quyền chạy lệnh | Được | cấm theo mẫu chữ; Codex toàn quyền |
| Quản lý việc | Yếu | 346 việc xong còn nằm ở mục đang làm |
| Kiểm cả luồng như người dùng | Yếu | 0 kịch bản trong repo |
| Chi phí ngữ cảnh | Yếu | 193 nghìn token mỗi lần gọi |
| Sao lưu và máy móc | Yếu | một máy, đĩa đầy 97 %, 44 commit chưa đẩy |
| Giá trị tới quán | Yếu | chưa chạy ngày nào |

## 6. Kế hoạch cải thiện

Việc của chủ repo được gom vào bước 1, bước 2 và bốn câu ở nhóm D. Các bước còn lại AI làm được, chỉ chờ chủ repo duyệt thiết
kế ở bước 6.

### Nhóm A. Làm ngay, ít rủi ro

1. **Đẩy code lên GitHub** (chủ repo chạy). Xong khi không còn commit nào chỉ có trên máy này.
2. **Giải phóng đĩa** (chủ repo chạy). Đóng các `make dev` đang chạy trước. Tôi đã chạy thử phần tạo danh sách mà không xoá
   gì: nó ra 223 thư mục, đều sinh lại được, đều thuộc worktree đã nhập và ba ngày nay không ai sửa. Docker báo thu lại được
   21 GB cache, các thư mục `.next` thêm 6,6 GB. `node_modules` có thể trả lại ít hơn số `du` báo, vì nhiều bản dùng chung dữ
   liệu trên đĩa. Xong khi đĩa trống trên 40 GB.

   Khối đầu đẩy code và tạo danh sách *don-lean-wt.txt* ở thư mục nhà, không xoá gì. Mở danh sách ấy xem, bỏ dòng nào muốn
   giữ, rồi mới chạy khối sau.

   ```bash
   cd ~/Desktop/code/lean_ai_engineering_system && git push origin P4A-01
   cd ~/Desktop/code/lean_wt
   for d in */; do d=${d%/}
     [ -d "$d/fe/node_modules" ] || continue
     git -C "$d" merge-base --is-ancestor HEAD P4A-01 2>/dev/null || continue
     [ -n "$(find "$d/fe/src" -type f -mtime -3 | head -1)" ] && continue
     echo "$PWD/$d/fe/node_modules"; [ -d "$d/fe/.next" ] && echo "$PWD/$d/fe/.next"
   done > ~/don-lean-wt.txt
   wc -l ~/don-lean-wt.txt
   ```

   Khối này xoá. Sau đó lần dựng Docker kế tiếp sẽ chậm hơn, vì cache phải tải lại.

   ```bash
   tr '\n' '\0' < ~/don-lean-wt.txt | xargs -0 rm -rf
   docker builder prune -a
   ```

3. **Dọn sổ việc**: `./scripts/archive-done.sh --apply`, vào lúc không lane nào đang sửa `work/backlog.md`. Xong khi file còn
   khoảng 0,6 MB.
4. **Ba sửa nhỏ cho cổng nhanh lại**, cả ba đã thử trên bản sao:
   - Dòng 72 của `scripts/check-fe-rules.sh` đọc file bằng `:raw` thay cho `:encoding(UTF-8)`. Bước ấy từ 39 giây còn 1,7
     giây, kết quả giống hệt, 54 ca test vẫn xanh.
   - Thêm `.gitignore` ở gốc repo với một dòng `.DS_Store`.
   - `scripts/gate.sh` bỏ dấu ngoặc kép mà git thêm quanh tên file có dấu cách, trước khi xét "chỉ tài liệu đổi". Cùng với
     `.gitignore` ở trên, một lượt không đổi code từ 54 giây còn 8 giây. Đổi lại, lượt ấy không còn tình cờ biên dịch lại
     nhánh chung; bước 6 lo phần đó.

### Nhóm B. Sửa cổng, trước khi mở thêm lane

5. **Cổng không bao giờ im lặng.** Khi chạy tự động, tới giây 165 cổng tự dừng và báo AI rằng chưa kiểm xong. Xong khi chạy thử
   ở chế độ hook với một file dở trong `be/` thì thấy lời báo ấy.
6. **Gắn kết quả kiểm vào nội dung code** như mục 4.2, với dấu dùng chung cho mọi worktree. Bước này cần ADR. Xong khi commit
   backend chưa kiểm thì bị từ chối, và nhập một nhánh đã kiểm thì không phải chạy lại.

### Nhóm C. Làm dần

7. **Kiểm trên GitHub.** `npm ci` đã chạy được trên máy sạch từ 2026-12-23 (`T-529`), nên bước này không còn bị chặn. Xong khi mỗi lần đẩy
   code đều có kết quả kiểm từ một máy khác. Cách này cũng bớt tải cho máy đang làm việc.
8. **Ba tới năm kịch bản trình duyệt trong repo**: khách quét QR gọi món tới lúc quầy thu tiền, đơn web giao tận nơi, và bán tại
   quầy rồi đóng ngày.
9. **Duyệt bằng phiên mới** khi vắng AI thứ hai, và ghi cách dùng Gemini vào tài liệu chung (mục 4.6).
10. **Rút `CLAUDE.md` xuống dưới 20 KB** và để cổng đỏ khi vượt (mục 4.8).
11. **Script cấp mã việc** và **script dọn hằng tuần** (mục 4.4 và 4.8).
12. **Một phiên một việc.** Mở phiên mới khi ngữ cảnh qua 200 nghìn token: 41 % số lần gọi đang vượt mức này và ăn 60 % lượng
    đọc vào.

### Nhóm D. Chủ repo quyết

13. Luồng nào cho quán dùng thử trước, và khi nào mở pha 5?
14. Hai mươi việc còn mở: làm, bỏ, hay trả về hàng chờ?
15. `main` được đưa lên bằng `P4A-01` rồi dùng làm nhánh chung, hay bỏ hẳn?
16. Codex giữ toàn quyền, hay chỉ được ghi trong thư mục việc?

**Điều không nên làm lúc này** là thêm cổng, thêm luật hay thêm hãng AI trước khi xong nhóm A và B, vì hệ thống đang yếu ở chỗ
chạy những thứ đã có. Chỉ nâng hạn 180 giây cũng không đủ: mỗi lượt có đổi backend hay database sẽ phải chờ khoảng bốn tới
mười một phút.

## 7. Chín bước của bản đánh giá 11/11 đã tới đâu

[Bản đánh giá trước](../../../../work/proposals/danh-gia-he-thong-2026-11-11.md) đề ra chín bước. Cả ba bước cần chủ repo (1, 5,
7) đều chưa làm, còn các bước AI tự làm được thì xong hoặc xong một phần. Đó là lý do kế hoạch ở mục 6 gom việc của chủ repo
lại cho ít.

| Bước | Tình trạng hôm nay |
|---|---|
| 1. Dọn tồn đọng một lần | Chưa; tồn đọng nhiều hơn trước |
| 2. Sửa tóm tắt đầu phiên | Xong |
| 3. Cổng phạm vi chỉ tính việc đang mở | Có code, nhưng loãng lại vì việc xong vẫn nằm ở mục đang làm |
| 4. Git tự dọn sau commit | Có công cụ; phần chuyển sổ việc chưa từng chạy thật |
| 5. Đặt trần cho việc dở dang | Chưa |
| 6. Đo rồi cắt thời gian cổng | Một phần: giao diện đã nhanh, backend và database vẫn vượt hạn |
| 7. Cho `main` sống lại | Chưa; chậm 516 commit nay thành 1.069 |
| 8. Giảm tài liệu chung | Một phần nhỏ; sổ việc và quyết định lớn hơn |
| 9. Chữa test lúc xanh lúc đỏ | Phần lớn xong; còn `F-088`, đỏ khi nhiều phiên cùng chạy |

## 8. Cách đo lại

Chạy ở gốc repo. Lệnh đầu cho biết cổng tự động có còn bị cắt không: `hook_cancelled` phải gần 0.

```bash
python3 - <<'E'
import json, glob, os, collections
ngay = collections.defaultdict(collections.Counter)
for f in glob.glob(os.path.expanduser('~/.claude/projects/-Users-monghoaivu-Desktop-code-lean-ai-engineering-system/*.jsonl')):
    for dong in open(f, errors='replace'):
        if '"hookEvent":"Stop"' not in dong: continue
        try: o = json.loads(dong)
        except ValueError: continue
        a = o.get('attachment') or {}
        if a.get('hookEvent') == 'Stop': ngay[o['timestamp'][:10]][a['type']] += 1
for n in sorted(ngay)[-10:]: print(n, dict(ngay[n]))
E
wc -c CLAUDE.md work/backlog.md
git worktree list | wc -l
git rev-list --count origin/P4A-01..P4A-01
git rev-list --count main..P4A-01
df -h /System/Volumes/Data | awk 'NR==2{print $4}'
```

Số hôm nay của năm lệnh sau: `CLAUDE.md` 37.058 byte và sổ việc 1.346.526 byte; 298 worktree; 44 commit chưa đẩy; `main` chậm
1.069 commit; đĩa trống 14 GB.

## 9. Điều báo cáo này chưa kiểm được

- **Tôi không tự chạy trọn bộ kiểm backend, frontend và database**, vì hai lượt nặng cùng lúc dễ đỏ giả (`F-088`). Phiên viết
  [báo cáo code](../code-system/bao-cao-code-he-thong.md) cùng ngày đã chạy cả ba trên đúng commit này; tôi đọc nhật ký của nó
  và cả ba đều đạt.
- **Trước 22/11 cổng có bị cắt không.** Nhật ký phiên trên máy chỉ còn khoảng một tháng gần nhất.
- **Các phiên Codex chạy riêng.** Số liệu lấy từ nhật ký của Claude, nên không có chúng.
- **Độ chính xác của vài phép đếm.** Tỉ lệ "cổng xanh trước commit" do máy đọc lệnh và output, có thể lệch vài phần trăm.
- **Chất lượng code.** Phần này nằm trọn ở báo cáo code nói trên.

## 10. Prompt để làm tiếp ở phiên khác

```text
Đọc docs/private/report/AI-system/bao-cao-he-thong-ai-2026-12-23.md (mục 4 và 6), cùng F-091 và F-092 trong
work/findings.md. Làm bước 3, 4, 5, 6 theo đúng thứ tự; mỗi bước là một task riêng theo CLAUDE.md §3: ghi vào
work/backlog.md, khai scope, viết Acceptance trước, làm trong worktree riêng, commit từng bước.
Trước khi sửa, chạy lệnh ở mục 8 để có số của hôm đó.
Bước 3 chỉ chạy khi không lane nào đang sửa work/backlog.md; nếu có thì hỏi tôi.
Bước 6 đổi cách cổng hoạt động: viết ADR và test trước, chờ tôi duyệt thiết kế rồi mới sửa code.
Không đẩy code, không xoá gì; lệnh cần xoá thì đưa tôi chạy. Xong thì báo số trước và số sau.
```
