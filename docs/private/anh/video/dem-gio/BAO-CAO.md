# Đếm giò bằng camera: đã làm gì, kết quả ra sao

Ngày làm: 2027-01-02. Người làm: Claude, theo yêu cầu của chủ repo. Đây là bản thử xem có khả thi không,
chưa nối vào hệ thống của quán và không đổi dòng code nào của sản phẩm.

## Kết luận

- **Nhận ra miếng giò trong bát: khả thi.** Trên một bát model chưa từng thấy, máy đúng 26–27 trong 30 khung hình.
- **Cộng ra tổng số giò đã bán: chưa chắc.** Có một cách ra đúng 3/3 trên video này, nhưng cách đó được chọn sau khi
  đã biết đáp án và sẽ đếm thiếu lúc đông.
- **Chưa có con số độ chính xác thật.** Cả bài kiểm chỉ có một bát, một buổi, một kiểu ánh sáng.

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

## Kết quả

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

Cộng số giò cả video, đáp án đúng là 3:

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
  video. Cần kiểm mẫu camera có hỗ trợ RTSP không.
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
| `gio-thu-yolo26n.pt` | Model train thử | có |
| `nhan/images/` | 40 khung hình để train | không, là ảnh |
| `anh-kiem/` | Ảnh ghép để xem lại nhãn và kết quả | không, là ảnh |
| `gio-nhan-dien.mp4` | Video có vẽ ô quanh giò | không, là video |

## Chạy lại

Cần `ffmpeg`, Python và các gói `ultralytics`, `requests`; riêng `script/1` cần thêm gói CLIP của Ultralytics. Đứng ở thư
mục `dem-gio`, chạy `bash script/0-cat-khung.sh` trước để tạo thư mục `tam/` (xoá được), rồi chạy script cần xem, ví dụ
`python3 script/8-dem-theo-dot.py`. Muốn xem lại điểm của VLM mà không gửi ảnh đi đâu:
`python3 script/9-cham-vlm.py --cham-lai`. Khoá API nằm ngoài repo, ở `~/.config/ultralytics/api_key`.

`script/1`, `2`, `3`, `5` đã chạy ở thư mục tạm; sau khi chuyển về đây mới kiểm cú pháp, chưa chạy lại.
