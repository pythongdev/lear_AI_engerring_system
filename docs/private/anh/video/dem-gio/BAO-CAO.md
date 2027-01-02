# Đếm giò bằng camera: đã làm gì, kết quả ra sao

Ngày làm: 2027-01-02. Người làm: Claude, theo yêu cầu của chủ repo. Đây là bản thử xem có khả thi không,
chưa nối vào hệ thống của quán và không đổi dòng code nào của sản phẩm.

## Kết luận

- **Nhận ra miếng giò: có cơ sở, chưa ổn định.** Bản 1 gặp ngày khác thì sót gần hết giò bị rau phủ. Bản 2 học thêm video
  ngày ấy nên đã nhận ra, nhưng lại kém đi ở giò đã chan canh và ở video đầu (xem mục *Train lại lần 2*).
- **Cộng ra tổng số giò đã bán: chưa được.** Ở video ngày 01-01, thật là 4 thì bản 1 ra 8, bản 2 ra 6.
- **Bản 2 chưa được thử trên ngày nào nó chưa học.** Cần video ngày thứ ba mới biết nó có dùng được sang ngày mới không.
- **Chưa có con số độ chính xác thật.** Hai video cộng lại mới có 7 bát có giò.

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
- Phép cộng ngày 01-01 đã bỏ vùng đĩa lạ từ giây 181, vì chưa biết đĩa đó có tính không.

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
- **Tình huống mới:** khoảng giây 181 có người đặt lên bàn một đĩa nhiều miếng kèm đũa đen. Cần chủ quán cho biết đĩa này là gì
  và có tính vào số giò bán không.

## Chủ repo đã chốt (2027-01-02)

1. Đếm số giò trước, để xem có khả thi không. Chưa đếm bánh và trứng.
2. Ảnh `giò-dia.HEIC` là giò.
3. Mọi miếng giò đều đi qua bàn này, nên một camera là đủ.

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

1. **Chủ quán giảm độ sáng hoặc che bớt đèn** trên bàn, vì giò cháy trắng thì mắt người cũng khó thấy.
2. **Chủ quán quay video giờ đông** từ đúng camera này, trước mắt 2 buổi khác ngày, mỗi buổi khoảng 1 giờ. Nên có đủ: bát 0,
   1, 2, 3 giò; giò trên đĩa; giò bị rau che hoặc chìm trong canh; hai bát sát nhau; hộp mang về.
3. **Chủ quán đếm tay số giò** của buổi dùng để kiểm.
4. **Claude gắn nhãn nháp bằng VLM 4B, soát lại, rồi train YOLO** với khoảng 500 khung hình đầu. Buổi kiểm phải khác ngày
   với buổi train, vì các khung liền nhau gần như giống hệt và cho điểm cao giả.
5. **Làm lại cách cộng** cho lúc đông: theo từng bát và chỉ tính một lần khi bát rời bàn.
6. **Chạy song song với người đếm tay.** Mục tiêu đề xuất là đúng ít nhất 95% số bát. Để tin được mức đó, kiểm trên 200 bát của
   một ngày riêng và sai không quá 4 bát.

## Máy chủ và chi phí

- **Train:** máy Mac đủ cho bản nhỏ. Bản lớn hơn có thể thuê RTX 4090 của Ultralytics, 0,89 USD/giờ, tài khoản mới được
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
| `ket-qua/` | Kết quả chấm, kết quả thô của VLM, nhãn nháp, nhật ký train | có |
| `nhan/labels/` | Nhãn đã duyệt của 40 khung hình | có |
| `nhan/labels-lan-2/` | Nhãn đã duyệt của 95 khung hình lần 2 | có |
| `gio-thu-yolo26n.pt` | Model bản 1 | có |
| `gio-thu-2-yolo26n.pt` | Model bản 2 | có |
| `nhan/images/` | 40 khung hình để train | không, là ảnh |
| `anh-kiem/` | Ảnh ghép để xem lại nhãn và kết quả | không, là ảnh |
| `gio-nhan-dien.mp4` | Video có vẽ ô quanh giò | không, là video |

## Chạy lại

Cần `ffmpeg`, Python và các gói `ultralytics`, `requests`; riêng `script/1` cần thêm gói CLIP của Ultralytics. Đứng ở thư
mục `dem-gio`, chạy `bash script/0-cat-khung.sh` trước để tạo thư mục `tam/` (xoá được), rồi chạy script cần xem, ví dụ
`python3 script/8-dem-theo-dot.py`. Muốn xem lại điểm của VLM mà không gửi ảnh đi đâu:
`python3 script/9-cham-vlm.py --cham-lai`. Khoá API nằm ngoài repo, ở `~/.config/ultralytics/api_key`.

`script/1`, `2`, `3`, `5` và `script/11` đến `15` đã chạy ở thư mục tạm; sau khi chuyển về đây mới kiểm cú pháp, chưa chạy lại.
Các script từ 11 trở đi còn trỏ tới thư mục tạm đó nên phải sửa đường dẫn trước khi chạy.
