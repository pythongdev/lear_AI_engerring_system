# Đếm giò bằng camera: đã làm gì, kết quả ra sao

Ngày làm: 2027-01-02. Người làm: Claude, theo yêu cầu của chủ repo. Đây là bản thử xem có khả thi không,
chưa nối vào hệ thống của quán và không đổi dòng code nào của sản phẩm.

## Kết luận

- **Lần 3 đã đếm gần đúng, nhưng chưa đủ tin để đối soát tiền.** Ngày 29-12 không dùng để train, thật có 41 miếng và máy đếm 39.
  Cùng ngày đó bản 1 đếm 57, bản 2 đếm 52.
- **Tính từng miếng:** máy bắt đúng 36/41, sót 5 và đếm thừa 3. Tổng 39 đẹp hơn thực tế vì lỗi sót và lỗi thừa bù cho nhau.
- **Không cần đổi sang model lớn hơn, cũng chưa cần thuê máy.** Ba model từ 2,5 đến 28,6 triệu tham số cho điểm gần như nhau.
- **Thứ đang thiếu là ví dụ.** Phần lớn miếng sót nằm ở bát có 2 miếng và ở cốc mang về, hai loại này còn rất ít trong dữ liệu train.

## Ba lần train, tóm tắt

| | Lần 1 | Lần 2 | Lần 3 |
|---|---|---|---|
| Máy học gì | Khoanh từng miếng giò | Khoanh từng miếng giò | Tìm bát, rồi xem bát có 0, 1 hay 2 miếng |
| Dữ liệu | 40 khung, 59 miếng, 1 ngày | 95 khung, 165 miếng, 2 ngày | 154 khung để tìm bát; 9241 ảnh bát, 4 ngày |
| Thời gian train trên máy Mac | 350 giây | 438 giây | 575 + 94 + 89 giây |
| Cách cộng | Số lớn nhất trong mỗi đợt | Như lần 1 | Theo từng bát, mỗi miếng tính một lần |
| 30-12 và 31-12, thật 42 | 63 | 55 | 37 (khi chưa học ngày đang chấm) |
| 29-12, thật 41 | 57 | 52 | **39** |
| Học được gì | Rau phủ lên giò là không thấy | Học nhầm "có rau" thành "có giò" | Bát chỉ có rau gần như hết bị nhầm |

Lần 1 và lần 2 từng có điểm đẹp vì được chấm trên chính những buổi đã học. Sang ngày khác thì hỏng. Từ lần 3, phần
nhìn số miếng luôn được chấm trên ngày nó chưa học.

## Train lại lần 3 (2027-01-02)

**Đổi cách làm.** Một miếng giò nhỏ và hay bị rau che, còn bát thì to và rõ. Vì vậy máy làm ba bước: tìm mọi bát và cốc; nhìn
từng bát để nói có 0, 1 hay 2 miếng; đi theo bát đó và chỉ cộng khi số miếng tăng lên. Máy cũng tự nhận ra bát đựng giò dự trữ nên
không phải đặt tay vùng che cho từng ngày nữa.

**Dữ liệu.** Video ngày 01-01, 02-01, 30-12 và 31-12. Claude xem hình và gắn nhãn ngay trong phiên làm việc này; không gửi
hình lên Ultralytics hay máy thuê.

**So ba cỡ model.** Giấu hẳn một ngày, học các ngày còn lại rồi đếm ngày bị giấu. Gộp hai ngày 30-12 và 31-12, thật có 42 miếng:

| Model nhìn bát | Số tham số | Đúng | Sót | Thừa | Train một lượt |
|---|---|---|---|---|---|
| MobileNetV3-small | 2,5 triệu | 35 | 7 | 4 | 89 giây |
| ResNet18 | 11,7 triệu | 34 | 8 | 6 | 94 giây |
| ConvNeXt-Tiny | 28,6 triệu | 35 | 7 | 4 | 208–246 giây |

Chênh nhau một, hai miếng là trong mức may rủi, vì mỗi model chỉ train một lượt cho mỗi cách chia. Bộ tìm bát đã thấy một số khung của
ngày 30-12 khi học, và quy tắc cộng cũng được chỉnh theo video ngày đó, nên điểm ngày 30-12 hơi dễ. Bài thi công bằng nhất là 29-12. Bản cuối lấy trung bình hai model nhỏ (34 đúng, 8 sót, 3 thừa).
Cả 8 miếng sót của nó là 5 bát hai miếng bị đếm thành một và 3 cốc mang về.

**Chấm ngày 29-12.** Claude đếm bằng mắt và khoá đáp án trước khi chạy model. Cấu hình cũng khoá trước, chấm một lần
(`ket-qua/cham-lan-3.txt`).

| Video 29-12 | Thật | Bản 1 | Bản 2 | Lần 3 | Lần 3: đúng / sót / thừa |
|---|---|---|---|---|---|
| 07:30–08:00 | 22 | 26 | 27 | 22 | 21 / 1 / 1 |
| 08:00–08:30 | 19 | 31 | 25 | 17 | 15 / 4 / 2 |
| **Cộng** | **41** | **57** | **52** | **39** | **36 / 5 / 3** |

Vì sao sai:

- **Sót 3 miếng ở bát hai miếng.** Ngày này có 4 bát như vậy, máy chỉ đếm đúng 1.
- **Sót 1 miếng ở cốc mang về**, và sót 1 miếng ở bát chỉ lộ giò khoảng một giây rưỡi.
- **Thừa 1 miếng** vì bát đi ra nồi rồi quay lại bị coi là bát mới.
- **Thừa 1 miếng** vì miếng đã bưng đi được mang trở lại bàn, sau đó bỏ lại vào rổ (phút 13:12 của video 08:00).
- **Miếng "thừa" còn lại là máy đúng, Claude đếm sót.** Ở phút 20:42 của video 08:00 có người gắp giò vào bát, thả vào nồi rồi
  múc ra mang đi. Đáp án đã khoá nên vẫn giữ 41, nhưng thật ra ngày này có ít nhất 42 miếng.

**Hai cách chấm.** Cách khoá từ đầu so cả khoảng thời gian của bát, cho 26/37 bát và cốc đúng, sót 9, thừa 7. Xem lại hình thì cách này
ghép nhầm khi máy nối hai bát khác nhau thành một vệt dài. Số 36/5/3 dùng cách so đúng lúc từng miếng được đếm, viết **sau khi** đã xem
kết quả. Cả hai đều nằm trong `ket-qua/cham-lan-3.txt`.

**Đã thử mà không dùng:** tự ghép ảnh bát một miếng thành bát hai miếng để có thêm ví dụ. Giò trắng lẫn vào thành bát trắng nên ảnh ghép
không giống thật.

## Có nên đổi model, có cần thuê máy không

- **Model lớn hơn: chưa.** Model lớn gấp 11 lần không đếm đúng hơn. Sẽ thử lại khi có nhiều ví dụ hơn.
- **Thuê máy: chưa.** Train lại toàn bộ mất khoảng 13 phút trên máy Mac. Thuê máy còn phải gửi hình của quán ra ngoài, việc này chủ
  quán chưa đồng ý.
- **Nên đổi về sau: bộ tìm bát.** Hai model nhìn bát dùng giấy phép BSD, dùng tự do. Riêng bộ tìm bát vẫn là YOLO của Ultralytics, bị
  ràng buộc như ở mục *Rủi ro*.

## Thử trên hai ngày mới: 30-12 và 31-12 (chấm 2027-01-02)

Bốn video tải từ thẻ nhớ camera, mỗi ngày từ 07:30 đến 08:30. Claude đếm bằng mắt và khoá đáp án trước khi chạy model trên từng
video (`ket-qua/dap-an-nhieu-ngay.json`). Model, ngưỡng và luật cộng giữ nguyên như lần trước. Chủ quán chưa đếm lại để đối chiếu.

| Video | Thật | Bản 1 | Bản 2 |
|---|---|---|---|
| 30-12, 07:30–08:00 | 7 | 12 | 11 |
| 30-12, 08:00–08:30 | 11 | 15 | 12 |
| 31-12, 07:30–08:00 | 14 | 25 | 21 |
| 31-12, 08:00–08:30 | 10 | 11 | 11 |
| **Cộng** | **42** | **63** | **55** |

42 miếng gồm 38 miếng trong 33 bát và 4 miếng trong 4 cốc mang về. Có 5 bát đựng 2 miếng. Ngoài ra có 18 bát và cốc không có giò.

Ba số gần đúng (bản 2 ở video 30-12 lúc 08:00, cả hai bản ở video 31-12 lúc 08:00) là do lỗi thừa và lỗi thiếu bù cho nhau,
không phải vì máy đếm đúng. Tính theo khung hình, ở những đoạn mắt người nhìn rõ:

| Khung hình | Bản 1 đúng | Bản 2 đúng |
|---|---|---|
| Có giò, chưa chan canh | 284/1422 (20%) | 594/1422 (42%) |
| Có giò, đã chan canh | 339/725 (47%) | 325/725 (45%) |
| Bát không có giò | 876/1106 (79%) | 473/1106 (43%) |
| Bát đựng thịt khác | 107/253 (42%) | 72/253 (28%) |
| Bàn trống | 14376/14414 (99,7%) | 14414/14414 (100%) |

Vì sao sai:

- **Bát chỉ có rau bị báo là có giò.** Video 30-12 lúc 07:30, phần cộng thừa của bản 2 rơi vào các đợt có bát như vậy.
- **Bát có 2 miếng sát nhau chỉ được một ô**, nên bị tính là 1.
- **Bát thịt khác và cốc mang về** bị nhận nhầm, vì bộ dữ liệu train chưa có.
- **Luật cộng theo đợt** tính một bát thành hai khi máy mất dấu quá 5 giây.

Cả hai bản đều báo có giò ít nhất 1 giây trong lúc có mặt từng bát của cả 33 bát. Con số này dễ dãi, vì ô báo có thể nằm ở bát bên cạnh.

Những cách làm ở quán mà bản thử trước chưa biết:

- Giò được thả vào nồi cho nóng, khoảng một phút sau mới múc ra bát (2 lần, mỗi lần 2 miếng).
- Giò đã nằm trong bát rồi mới đổ sang cốc mang về.
- Miếng đã gắp đôi khi được bỏ lại vào âu.
- Ngày 31-12, lúc 07:35:59 có người dùng đũa đen gắp 1 miếng rồi mang đi luôn. Miếng này không nằm trong số 42.
  Chủ quán chốt sau đó: tính là bán.

## Train lại lần 2 (2027-01-02)

Gắn nhãn thêm video ngày 01-01 rồi train lại từ đầu: 95 khung, 165 miếng giò, gồm 59 miếng ngày 02-01 và 106 miếng ngày
01-01; 18 khung ngày 01-01 không có giò. VLM 4B vẽ nhãn nháp, Claude soát và sửa (`script/11` đến `script/13`). Đã gửi lên
Ultralytics 83 khung, cắt vùng bàn và che phần đầu người. Train 36 vòng, 438 giây trên máy Mac.

Bài chấm viết trước khi xem kết quả (`script/14`, `ket-qua/so-hai-ban.txt`). Dòng "giữ riêng" là bát không đưa vào train.

| Phép chấm | Bản 1 | Bản 2 |
|---|---|---|
| Bát giữ riêng ngày 01-01, rau phủ trên giò | 0/310 khung đúng | **298/310** |
| Cùng bát đó, đã chan canh | **36/38** | 16/38 |
| Bát thứ ba ngày 02-01, giữ riêng | **71/79** | 54/79 |
| Bát không có giò, giữ riêng: khung báo nhầm | 13/28 | 10/28 |
| Cộng cả video 01-01 (thật 4) | 8 | 6 |
| Cộng cả video 02-01 (thật 3) | 3 | 3 |

- **Rau phủ giò thì đã nhận ra**, nhưng bát giữ riêng vẫn cùng video, cùng lúc với các bát đã học. Điểm này chưa chứng minh
  được cho ngày mới.
- **Chan canh và video đầu kém đi.** Suy đoán: dữ liệu mới nghiêng về bát có rau phủ, còn bát đã chan canh thì ít.
- **Báo nhầm một món đồ cố định ở mép phải bàn** suốt cả đoạn. Sau khi xem kết quả, thử bỏ dải mép đó (`script/15`) thì bản
  2 thấy đủ 4 bát ở 49/50 khung và cộng cả video ra 5. Miếng thừa còn lại là bát không có giò ở giây 251.
- Phép cộng ngày 01-01 đã bỏ vùng đĩa lạ từ giây 181, vì lúc chấm chưa biết đĩa đó có tính không. Chủ quán chốt sau đó: tính là bán.

## Video ngày khác (quay 01-01-2027, chấm 2027-01-02)

Video dài 4 phút 18 giây, 1280 × 720. Đếm bằng mắt: 4 bát có giò, mỗi bát 1 miếng; 2 bát cuối không có giò. Chấm bằng đúng
model và đúng luật cộng đã có từ trước, không chỉnh gì (`script/10`, `ket-qua/video-ngay-khac.txt`).

| Đoạn | Thật | Máy thấy |
|---|---|---|
| 4 bát, rau phủ trên giò, chưa chan canh | 4 | 216/230 khung không thấy miếng nào |
| 4 bát, phần lớn đã chan canh | 4 | 44/50 khung thấy 3 hoặc 4 miếng |
| Bàn không có bát giò | 0 | 180/180 khung đúng |
| 2 bát không có giò | 0 | 29/95 khung báo nhầm có giò |
| Cộng cả video | 4 | 8 |

- **Nguyên nhân rõ nhất là cách bày.** Video đầu cho rau trước, giò nằm trên rau. Video này cho giò trước, rau phủ lên trên.
  Model chưa từng thấy kiểu này. Chan canh xong giò nổi lên thì máy lại nhận ra.
- **Không phải do video kém nét.** Hạ video đầu xuống cùng độ nét 720p rồi chấm lại, điểm vẫn là 71/79 khung.
- **Báo nhầm ở bát không có giò** vì bộ dữ liệu train chưa có bát nào như vậy sau khi chan canh.
- **Tình huống mới:** khoảng giây 181 có người đặt lên bàn một đĩa nhiều miếng kèm đũa đen. Chủ quán chốt sau đó: tính
  là bán.

## Chủ repo đã chốt (2027-01-02)

1. Đếm số giò trước, để xem có khả thi không. Chưa đếm bánh và trứng.
2. Ảnh `giò-dia.HEIC` là giò.
3. Mọi miếng giò đều đi qua bàn này, nên một camera là đủ.
4. **Tính là bán:** miếng gắp bằng đũa đen rồi mang đi luôn (31-12, lúc 07:35:59); đĩa nhiều miếng ở giây 181 ngày 01-01; bát giò hâm
   trong nồi rồi bưng đi (29-12, video 08:00, phút 20:42).
5. **Không tính là bán:** miếng đã bưng đi rồi mang về bỏ lại rổ (29-12, video 08:00, phút 13:12).
6. Đồng ý tải thêm video 07:30–08:30 các buổi sáng khác còn trong thẻ nhớ camera bàn canh về máy Mac, để train lần 4.

## Đã làm gì

1. **Xem dữ liệu.** Có 4 ảnh điện thoại và 1 video dài gần 4 phút. Đếm bằng mắt: video có 3 bát, mỗi bát 1 giò.
2. **Cắt vùng bàn** (`script/0`). Miếng giò chỉ dài khoảng 115 điểm ảnh trong khung 2880 × 1620, nên phải cắt riêng
   vùng bàn thì model mới thấy rõ. Âu giò dự trữ được che lại để không bị đếm nhầm.
3. **Thử model có sẵn YOLOE, chạy trên máy** (`script/1`, `script/2`). Gõ chữ mô tả thì tìm được bát và rau nhưng gần
   như không nhận ra giò. Đưa 2 miếng làm mẫu thì bắt được giò ở nhiều khung, nhưng báo nhầm rất nhiều.
4. **Gắn nhãn** (`script/3`, `script/4`). Model đề xuất nhãn nháp, Claude xem và chọn từng ô đúng. Được 40 khung hình với
   59 miếng giò, tất cả từ hai bát đầu. 10 khung trong đó không có giò, để model học cả trường hợp không có.
5. **Train YOLO26n** (`script/5`) trên máy Mac M1 Pro: 18 vòng, 350 giây.
6. **Chấm YOLO trên bát thứ ba** (`script/6`, `script/7`).
7. **Thử Ultralytics VLM** (`script/9`) bằng khoá API của chủ repo. Đã gửi lên Ultralytics 49 khung hình: 19 khung cắt
   vùng bàn và 30 khung ở đoạn bát thứ ba đã che phần đầu người. Đã soát lại 30 khung này, không khung nào lộ mặt.
8. **Thử hai cách cộng số giò** (`script/7`, `script/8`).

## Kết quả trên video đầu

Số khung hình đếm đúng số giò, trên cùng 30 khung của bát thứ ba:

| Cách | Đúng | Cần train? |
|---|---|---|
| Ultralytics VLM 2B | 26/30 | không |
| Ultralytics VLM 4B | 27/30 | không |
| YOLO26n train thử | 26/30 | có, 40 khung hình |

- Trong 30 khung này, cả ba chỉ sót chứ không báo thừa. Phần lớn lỗi ở lúc bát đang di chuyển nên bị nhoè, hoặc đèn
  làm cháy trắng khiến giò lẫn vào bát.
- YOLO hay vẽ hai ô chồng lên một miếng. Chưa bỏ ô trùng thì đúng 62/79 khung của cả đoạn, bỏ rồi thì đúng 71/79
  (ngưỡng tin cậy 0,25; `ket-qua/dem-theo-vet.txt`). Dòng YOLO trong bảng đã bỏ ô trùng.
- YOLO không nhận ra giò ở ảnh điện thoại nào trong 4 ảnh, kể cả giò trên đĩa. Video không có miếng giò nào loại trên
  đĩa nên model chưa được học loại đó.

Cộng số giò cả video đầu, đáp án đúng là 3:

| Cách cộng | Máy ra | Nhận xét |
|---|---|---|
| Theo dõi từng miếng | 8–12 | Bát đi từ khay ra nồi rồi về khay bị tính lại |
| Số giò nhiều nhất cùng lúc trong mỗi đợt làm | 3 | Chọn sau khi biết đáp án; lúc đông các đợt nối liền nhau sẽ đếm thiếu |

## Kế hoạch tiếp theo

1. **Train lần 4, nhắm vào bát hai miếng và cốc mang về.** Dùng thêm ngày 29-12 và tải thêm vài buổi sáng từ thẻ nhớ camera. Mỗi buổi
   một tiếng chỉ có khoảng 2 đến 4 bát hai miếng, nên cần nhiều ngày. Cần chủ quán đồng ý tải thêm.
2. **Chấm trên một ngày mới khác.** Ngày 29-12 đã xem lỗi rồi nên không còn là bài thi công bằng nữa.
3. **Chủ quán đếm tay một buổi** để kiểm lại cách đếm bằng mắt của Claude, vì Claude đã sót ít nhất một miếng.
4. **Nối cách đếm mới vào camera trực tiếp.** Hiện lần 3 mới đếm trên video đã tải về.
5. **Chạy song song với người đếm tay.** Mục tiêu đề xuất là đúng ít nhất 95% số bát, kiểm trên 200 bát của một ngày riêng và sai
   không quá 4 bát.

## Máy chủ và chi phí

- **Train:** máy Mac đủ cho cả ba lần train. Khi nào thật sự cần thì có thể thuê RTX 4090 của Ultralytics, 0,89 USD/giờ, tài khoản mới được
  tặng 5 USD ([bảng giá](https://www.ultralytics.com/pricing), xem ngày 2027-01-02).
- **Chạy hằng ngày:** một máy tính nhỏ đặt tại quán, nối camera qua mạng nội bộ. Chỉ gửi con số về máy chủ, không gửi
  video. Ngày 2027-01-02 đã nối thẳng được vào camera: xem trực tiếp, tải video cũ
  từ thẻ nhớ, và chạy model kịp 5 khung mỗi giây. Cách làm: [hướng dẫn camera](../camera/HUONG-DAN.md).
- **VLM:** đang miễn phí có thời hạn. Hợp để gắn nhãn hơn là chạy hằng ngày, vì phải gửi hình lên mạng.

## Rủi ro

- **Giấy phép.** Theo [Ultralytics](https://www.ultralytics.com/license), dùng YOLO của họ, kể cả nội bộ, và cả model tự
  train, thì phải mở mã cả dự án theo AGPL-3.0 hoặc mua giấy phép. Cần chốt trước khi nối vào hệ thống của quán.
- **Riêng tư.** Video và ảnh cắt có người của quán, mà repo này công khai. Vì vậy ảnh và video chỉ nằm trên máy, không
  commit.

## Trong thư mục này có gì

| Tên | Nội dung | Có trong git |
|---|---|---|
| `script/` | Các script đã dùng, đánh số theo thứ tự chạy | có |
| `ket-qua/` | Kết quả chấm, đáp án đếm bằng mắt, kết quả thô của VLM, nhãn nháp, nhật ký train | có |
| `nhan/labels/` | Nhãn đã duyệt của 40 khung hình | có |
| `nhan/labels-lan-2/` | Nhãn đã duyệt của 95 khung hình lần 2 | có |
| `nhan/labels-lan-3-bat/` | Nhãn bát và cốc của 154 khung hình lần 3 | có |
| `script/lan-3/` | Toàn bộ script lần 3; nhãn số miếng nằm trong `gan-nhan.py` và `gan-nhan-31.py` | có |
| `gio-lan-3-bat-yolo26n.pt` | Model lần 3, phần tìm bát | có |
| `gio-lan-3-resnet18.pt`, `gio-lan-3-mobilenet.pt` | Model lần 3, phần nhìn số miếng trong bát | có |
| `gio-thu-yolo26n.pt` | Model bản 1 | có |
| `gio-thu-2-yolo26n.pt` | Model bản 2 | có |
| `nhan/images/` | 40 khung hình để train | không, là ảnh |
| `anh-kiem/` | Ảnh ghép để xem lại nhãn và kết quả | không, là ảnh |
| `gio-nhan-dien.mp4` | Video có vẽ ô quanh giò | không, là video |

## Chạy lại

**Đếm một video bằng bản lần 3.** Lệnh này chạy hoàn toàn trên máy, in từng bát có giò theo phút:giây rồi tổng số miếng. Đứng ở thư mục
`dem-gio`:

```bash
python3 script/lan-3/dem-video.py ../video/29-12-2026_0730.mp4
```

Cần `ffmpeg` và các gói `ultralytics`, `torch`, `torchvision`, `opencv-python`, `scipy`. Đã thử trên một đoạn 50 giây có 3 miếng, máy ra
đúng 3. Các script train trong `script/lan-3/` chạy ở một thư mục tạm chứa ảnh đã cắt; sau khi chép về đây chỉ mới kiểm cú pháp.

**Chạy lại bản 1 và bản 2.** Cần `ffmpeg`, Python và các gói `ultralytics`, `requests`; riêng `script/1` cần thêm gói CLIP của Ultralytics. Đứng ở thư
mục `dem-gio`, chạy `bash script/0-cat-khung.sh` trước để tạo thư mục `tam/` (xoá được), rồi chạy script cần xem, ví dụ
`python3 script/8-dem-theo-dot.py`. Muốn xem lại điểm của VLM mà không gửi ảnh đi đâu:
`python3 script/9-cham-vlm.py --cham-lai`. Khoá API nằm ngoài repo, ở `~/.config/ultralytics/api_key`.

Chấm lại hai ngày 30-12 và 31-12 cần video trong thư mục `../video`, mỗi video mất hơn 2 phút:

```bash
python3 script/16-chay-hai-ban.py 1230-0730 ../video/30-12-2026_0730.mp4
python3 script/17-cham-nhieu-ngay.py 1230-0730
```

`script/1`, `2`, `3`, `5` và `script/11` đến `15` đã chạy ở thư mục tạm; sau khi chuyển về đây mới kiểm cú pháp, chưa chạy lại.
Các script từ 11 đến 15 còn trỏ tới thư mục tạm đó nên phải sửa đường dẫn trước khi chạy. `script/16` và `17` đã chạy ngay tại đây.
