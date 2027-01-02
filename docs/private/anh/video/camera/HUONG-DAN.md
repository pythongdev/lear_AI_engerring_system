# Camera của quán: tìm, đăng nhập, tải video, đếm giò trực tiếp

Viết ngày 2027-01-02, cho chủ quán. Mọi lệnh đã chạy thử trên máy Mac này trong ngày đó.

Repo này công khai, nên file này **không ghi** địa chỉ, số seri hay mật khẩu camera. Ba thứ đó chỉ nằm trên máy Mac. Đừng
chép chúng vào file nào trong repo.

Mở Terminal và vào thư mục này trước khi chạy lệnh:

```bash
cd ~/Desktop/code/lean_ai_engineering_system/docs/private/anh/video/camera
```

## 1. Tìm xem quán có bao nhiêu camera

Máy Mac phải đang nối Wi-Fi của quán.

```bash
python3 camera.py tim
```

Khoảng 30 giây sau máy in ra từng camera: địa chỉ, loại máy, số seri, các cổng đang mở.

**Cách nhận ra camera nào là camera nào.** Trong ứng dụng Imou Life, xuất một video của camera cần tìm. Tên file video có
chứa số seri, ví dụ `20270102143309208_0_<SỐ SERI>.MP4`. Dòng nào có đúng số seri ấy là camera đó.

**Vì sao phải dò hai mạng.** Quán có hai lớp mạng: máy Mac nối vào bộ phát Wi-Fi, còn camera nối vào modem nhà mạng. Chỉ dò
mạng của máy Mac thì không thấy camera nào. Lệnh trên tự dò cả hai.

**Lệnh này không thấy được:** camera đang tắt, camera nối mạng khác, và các camera nằm sau một đầu ghi. Dòng ghi *không phải
Imou* là thiết bị có cổng giống camera nhưng của hãng khác, phải ra tận nơi xem.

## 2. Đăng nhập

Cần **mã an toàn (Safety Code)** của đúng chiếc camera đó, khoảng 8 ký tự chữ in hoa và số. Mã nằm ở tem dưới đáy camera, hoặc
trong Imou Life ở phần thông tin thiết bị. Đây không phải mật khẩu tài khoản Imou Life. Tên đăng nhập luôn là `admin`.

Lưu địa chỉ và mã vào máy, làm một lần. Khi gõ mã, màn hình không hiện gì là đúng:

```bash
mkdir -p ~/.config/imou
read "ip?Dia chi camera: " && (umask 077; printf %s "$ip" > ~/.config/imou/gio-ip)
read -s "p?Ma camera: " && (umask 077; printf %s "$p" > ~/.config/imou/gio); unset p
```

Thử đăng nhập và chụp một khung hình:

```bash
python3 camera.py thu
```

Nếu máy báo **sai mật khẩu thì dừng lại và kiểm tra mã**, đừng chạy đi chạy lại, vì camera có thể tự khoá khi bị thử sai nhiều
lần.

## 3. Tải video cũ từ thẻ nhớ

Ghi giờ bắt đầu, rồi số phút muốn tải:

```bash
python3 camera.py tai 2026-12-30T07:30 30
```

Video nằm ở thư mục `docs/private/anh/video/video`, tên theo ngày giờ, ví dụ `30-12-2026_0730.mp4`, mở được bằng QuickTime.

- **Thời gian tải:** từ nửa thời lượng video tới bằng thời lượng video. Máy Mac phải mở và nối Wi-Fi suốt lúc đó.
- **Dung lượng:** khoảng 0,5 đến 0,7 GB cho một giờ.
- **Thẻ nhớ giữ được bao lâu:** ngày 02-01-2027 còn video từ 26-12, không còn video 23-12. Cần ngày nào thì tải trong vòng một
  tuần.
- **Đồng hồ trên hình có chỗ nhảy cóc** vài chục giây. Camera không ghi lúc đó, có lẽ vì nó chỉ ghi khi có chuyển động.
- **Đừng đưa video lên git.** Video có người trong nhà và nhân viên.

## 4. Lỗi hay gặp

| Máy báo | Nghĩa là | Làm gì |
|---|---|---|
| `Sai mật khẩu` | Mã không đúng với camera này | Xem lại tem, đúng chữ hoa; số 0 dễ lẫn chữ O |
| `Camera không có video ở giờ này` | Thẻ đã ghi đè, hoặc lúc đó không ghi | Thử giờ khác |
| `Chưa có ~/.config/imou/...` | Chưa làm bước 2 | Làm bước 2 |
| `timed out`, `No route to host` | Không tới được camera | Kiểm Wi-Fi. Địa chỉ có thể đã đổi: chạy lại `tim`, rồi lưu địa chỉ mới |

## 5. Đếm giò trực tiếp có được không

**Về tốc độ: được.** Ngày 02-01-2027 đã nối thẳng luồng camera vào model trên máy Mac này trong 15 giây. Mỗi khung hình tính
mất 32 phần nghìn giây, trong khi để theo kịp 5 khung mỗi giây chỉ cần dưới 200. Chạy thử:

```bash
python3 camera.py dem 20
```

Lệnh này cần cài thêm gói `ultralytics`. Nó in ra **số miếng giò đang thấy trên bàn**, chưa phải tổng số đã bán. Lần thử trên
chỉ đo tốc độ: lúc đó là buổi chiều, camera không chĩa vào bàn nên không có giò để đếm.

**Về độ chính xác: gần được.** Lệnh trên vẫn dùng model bản 2. Bản tốt hơn là lần 3, hiện đếm trên video đã tải về. Trên hai ngày không dùng để
train: ngày 29-12 thật có 41 miếng, máy đúng 36, sót 5, thừa 3; ngày 28-12 thật có 23 miếng, máy đúng 20, sót 3, thừa 3. Bản lần 4 dùng model
nhìn tốt hơn nhưng chưa thắng lần 3 ở ngày 28-12. Chi tiết ở [báo cáo đếm giò](../dem-gio/BAO-CAO.md).

Đếm một video đã tải:

```bash
cd ../dem-gio
python3 script/lan-3/dem-video.py ../video/29-12-2026_0730.mp4
```

Trước khi đếm trực tiếp để dùng thật còn bốn việc:

1. **Sửa phần theo dõi bát** để bát đi ngang không bị nhận nhầm, và dạy thêm cốc mang về là loại máy còn hay sót.
2. **Chấm lại** trên một ngày chưa dùng để train.
3. **Nối bản đang dùng vào luồng camera.** Cách đếm theo từng bát đã có, nhưng mới chạy trên video có sẵn.
4. **Giữ camera đứng yên.** Camera này xoay được, và chiều 02-01 nó đã ngẩng lên khỏi bàn. Giờ bán phải luôn ở góc buổi sáng.

Khi bốn việc đó đạt, cho máy chạy song song với người đếm tay vài ngày, khớp rồi mới tin số của máy.

## 6. Sau này còn làm thêm được gì

Đều là hướng có thể thử với chính camera này, chưa việc nào được làm hay hứa chắc.

| Việc | Cần thêm gì | Mức khó |
|---|---|---|
| Số giò theo từng giờ, từng ngày | Đếm giò đạt trước | Vừa |
| So số giò ra khỏi bàn với số giò trên đơn, báo khi lệch | Đếm giò đạt, và nối với phần mềm của quán | Vừa |
| Báo sắp hết giò ở âu dự trữ | Video lúc âu đầy, lưng, gần hết | Vừa |
| Đếm số bát canh ra khỏi bàn | Gắn nhãn thêm cho bát | Dễ hơn giò, vì bát to và rõ |
| Đếm trứng, bánh | Camera phải nhìn thấy chỗ làm món đó | Chưa biết |
| Báo khi camera bị xoay lệch hoặc mất hình | Không cần train | Dễ |

Trước khi dùng hằng ngày còn phải chốt hai chuyện:

- **Máy chạy.** Cần một máy luôn bật đặt tại quán. Máy Mac này đủ sức, nhưng ngủ hoặc mang đi thì ngừng đếm.
- **Giấy phép.** YOLO của Ultralytics đòi mở mã cả dự án hoặc mua giấy phép, kể cả khi chỉ dùng trong quán. Xem phần *Rủi ro*
  của báo cáo.
