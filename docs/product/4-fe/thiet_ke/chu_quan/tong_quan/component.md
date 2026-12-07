# Các khối giao diện của trang Tổng quan

Bản thiết kế nằm ở [tong-quan.html](tong-quan.html), mở trực tiếp từ file và
không kết nối hệ thống. Cập nhật **2026-12-01 theo phiếu TQ-02 do Claude giao**,
dựa trên nền T-388 và bốn lời chủ repo chọn ngày 2026-12-01. Đây là bản mẫu với
số minh hoạ; không chốt luật nghiệp vụ, không đọc API và không lưu dữ liệu.
Đường dẫn và các khối giao diện thật vẫn do
[01-khung-fe.md](../../../01-khung-fe.md) cùng `fe/` nắm.

## Thứ tự trang và phần Lúc này

Sau đầu trang là **Lúc này**, trước bộ chọn kỳ và toàn bộ tổng kết. Mốc đọc
ghi rõ **16:21:23 ngày 16/11/2026, giờ Việt Nam**, giữ từ bản chụp máy phát
triển của nền T-388. Không đổi mốc nguồn thành ngày minh hoạ, không cộng các
số này vào tổng kết theo kỳ.

Nội dung từ dải cần chú ý đến biểu mẫu số tối thiểu giữ nguyên HTML của nền:
số bàn đang phục vụ; *Đã ra* và *Còn thiếu*, mỗi bảng có mười một dòng tại
quán đúng thứ tự, kể cả tên lặp, cùng nhóm giao hàng trực tuyến đang trống;
tiến độ bán, tiền bán tạm tính và người đang làm. Những lý do chưa có số liệu
vẫn nguyên. *Còn thiếu gì* giữ ba mươi nguyên liệu, trạng thái thiếu người,
mười món với số khách đặt/đã ra. Không thêm đơn vị cho mục nguồn chưa có.
Biểu mẫu *Số tối thiểu của ngày* thử nhập được và không lưu dữ liệu.

## Tổng kết theo kỳ

Ba nút **Hôm nay · Tuần này · Tháng này**, mặc định *Hôm nay*. Ngày đang xem
minh hoạ là **Thứ Năm 17/12/2026**; không đọc ngày của máy.

| Kỳ | Khoảng đang xem | Kỳ trước cùng độ dài |
|---|---|---|
| Hôm nay | 17/12/2026, 1 ngày | 16/12/2026, 1 ngày |
| Tuần này | Thứ Hai 14/12–Thứ Năm 17/12/2026, 4 ngày | 07/12–10/12/2026, 4 ngày |
| Tháng này | 01/12–17/12/2026, 17 ngày | 01/11–17/11/2026, 17 ngày |

JavaScript thuần trong HTML cộng các dòng của `dailyData` thành `periodData`.
Tiền, đơn, suất, lượng nhập/dùng, ngày công và các lượt hoạt động dao động theo
ngày; tuần là bốn ngày cuối của tháng, hôm nay là ngày cuối của tuần. Số tháng
đối chiếu cũng có 17 dòng riêng. Không nhân số ngày bằng một ngày mẫu. Chuyển
kỳ cập nhật tiêu đề, tóm tắt và cả bảy khối; số nhập/dùng trong khối nguyên
liệu và mua thêm đổi theo kỳ.

Cả ba kỳ cùng kết thúc 17/12 nên **số còn, TB 7 ngày gần nhất và gợi ý mua
cùng một mốc**, không đổi chỉ vì người xem đổi kỳ. Mỗi dòng mua thêm có cả
lượng đã nhập và đã dùng trong kỳ để phân biệt dòng chảy trong kỳ với số còn.
Mẫu lấy 7 ngày có ghi dùng 11/12–17/12, gồm cả ngày đang xem; đây là giả định
cho số minh hoạ, không chốt mốc đọc của hệ thống thật.

## Danh mục khối và bảng mã

Bảng cuối HTML liệt kê đúng các mã `data-component` dưới đây. Công tắc
*Hiện tên các khối* mặc định tắt; bật lên thấy tên tiếng Việt. Bảng mã kỹ
thuật mặc định đóng. Khối nguyên liệu cần để ý thay mã và nội dung của khối
nguyên liệu cũ. Hai chỉ số ngoài phạm vi đã được gỡ cả dữ liệu, công thức và
liên kết; khối hiệu quả còn hai chỉ số.

| Mã `data-component` | Tên tiếng Việt khi bật công tắc | Nội dung |
|---|---|---|
| `KhungChuQuan` | Khung trang chủ quán | Vỏ trang nối điều hướng và nội dung. |
| `ThanhDieuHuong` | Thanh điều hướng | Điều hướng theo nhóm trang, giữ các liên kết. |
| `NhomDieuHuong` | Nhóm điều hướng | Một nhóm liên kết cùng mảng. |
| `TrangTongQuan` | Trang tổng quan | Lúc này đứng trước tổng kết theo kỳ. |
| `DauTrang` | Đầu trang | Tiêu đề chung Tổng quan. |
| `DaiCanDeY` | Dải cần chú ý | Các lý do chưa có dữ liệu của bản chụp. |
| `TheSo` | Thẻ chỉ số | Bàn đang phục vụ, tiến độ, tạm tính, người đang làm. |
| `BangDuLieu` | Bảng dữ liệu | Danh sách, bảng của bản chụp. |
| `HuyHieuTrangThai` | Nhãn trạng thái | Nhãn trong bản chụp. |
| `FormToiThieu` | Biểu mẫu số tối thiểu | Hai số tối thiểu và nút lưu minh hoạ. |
| `BoChonKy` | Bộ chọn kỳ | Ba nút và tiêu đề kỳ, mặc định Hôm nay. |
| `TomTatKy` | Tóm tắt kỳ | Tiền bán, người làm và số ngày chưa đối soát. |
| `DoanhThuKy` | Doanh thu trong kỳ | Tổng sau hoàn, đơn, năm kênh, so kỳ trước, món bán chạy, trạng thái đối soát từng ngày. |
| `NguyenLieuDaDung` | Nguyên liệu đã dùng | Nhập và dùng trong kỳ theo từng thứ, cùng đơn vị. |
| `NguyenLieuCanDeY` | Nguyên liệu cần để ý | Hiệu số nhập − dùng cộng dồn, ước tính ngày còn dùng, nhắc POS theo tỉ lệ. |
| `CanMuaThem` | Cần mua thêm | Gợi ý lượng và ước tiền theo công thức, nhãn chờ quyết. |
| `NguoiLamTrongKy` | Người làm trong kỳ | Người khác nhau, ngày công, năm số đếm mỗi người; căn cứ POS/tối thiểu từng ngày. |
| `HieuQuaCongViec` | Hiệu quả công việc | Doanh thu / ngày công và đơn / người; công thức có nhãn chờ chốt. |
| `DeXuatCaiThien` | Đề xuất cải thiện | Chỉ luật R1–R6 đang bật, mỗi câu có mã và liên kết tới số căn cứ. |

## Công thức và nguồn số minh hoạ

Tên và giá mua giữ từ nền T-388, không thêm tên món, kênh hay nguyên liệu:

- Năm kênh: Web giao hàng, Web đến lấy, Quét QR tại bàn, Nhân viên đặt hộ tại
  quán, Đặt trước qua điện thoại. “Đơn” là lượt đặt, không phải số hoá đơn của
  phiên bàn. Cộng tiền năm kênh khớp tổng sau hoàn; phân chia tiền phiên bàn
  vẫn chỉ là minh hoạ, cách gom chính thức chờ thiết kế của Claude.
- Món bán chạy minh hoạ: Combo “Đầy đủ” trứng chín. Không đặt lại giá bán món.
- Bột gạo 30.000 đ/kg, Thịt heo 100.000 đ/kg, Trứng 3.000 đ/quả, Giò
  120.000 đ/kg, Hành khô 50.000 đ/kg. Rau thơm vẫn dùng kg, nhưng minh hoạ
  tình huống **chưa ghi giá mua gần nhất** để hiện *chưa có giá*; không bịa giá
  thay thế. Không đổi đơn vị Trứng/vỉ, Giò/cái của bản chụp phục vụ.
- Người 1–4 lần lượt mang vai Người đứng quầy, Người tráng bánh, Người gấp
  bánh, Người canh & dọn. Một người có đi làm một ngày = **1 ngày công**.
  Mỗi người hiện ngày công, đơn ghi lúc đứng quầy, lần đi giao, lần huỷ, lần
  hoàn. Thứ tự cố định theo số người; không điểm, không hạng. Số POS khai là
  dữ liệu riêng, không tính từ số người chấm công hay số vai.

Số còn = tổng đã nhập − tổng đã dùng, gồm cộng dồn trước 01/12 và các dòng
đến 17/12. Mức dùng trung bình = lượng dùng của 7 ngày có ghi dùng gần nhất
chia 7; còn dùng khoảng N ngày = số còn / mức dùng ấy. Mỗi dòng hiện lượng
nhập gần nhất, ngày nhập và tỉ lệ nhắc; mẫu dùng mặc định **20%**. Chỉ khi số
còn **nhỏ hơn** lượng nhập gần nhất × tỉ lệ mới có nhãn **Nhắc POS kiểm tra**,
không kết luận tình trạng nguyên liệu thay người đọc.

Lượng gợi ý = max(0, mức dùng TB 7 ngày × số ngày muốn đủ − số còn).
Ước tiền = lượng gợi ý × giá mua gần nhất. Công thức xuất hiện một lần trong
khối mua thêm, cùng nhãn **gợi ý, chủ quán quyết**. Mẫu dùng **3 ngày — chờ
chủ quán đặt (U-127)**, không coi 3 là mặc định nghiệp vụ. Dòng không có giá
hiện *chưa có giá*, không tính là 0 đồng; tạm cộng chỉ các dòng có giá.
Dòng gợi ý bằng 0 vẫn hiện để đối chiếu phép max. Lượng gợi ý **làm tròn lên** theo đơn vị mua (quả: số nguyên; kg: 0,1 kg),
rồi mới nhân giá; Claude thêm khi duyệt TQ-02 vì không mua được 0,29 quả trứng. Các số khác chỉ làm tròn khi hiển thị.

Hiệu quả chỉ có **doanh thu / tổng ngày công** và **đơn / số người khác nhau
đã làm**. Cả hai có công thức và nhãn **cách tính đề xuất, chờ chủ quán chốt**;
mẫu số 0 thì hiện *Chưa tính được*. Chênh lệch doanh thu = (kỳ này − kỳ
trước) / kỳ trước × 100. Có ngày chưa đối soát thì tổng và tóm tắt ghi
*doanh thu kỳ chưa chắc*, kèm số ngày và danh sách trạng thái từng ngày.

## Đề xuất theo bản nháp luật

Khối ghi **bản nháp luật, chờ chủ quán duyệt (U-128)**. Hàm `suggestionsFor`
chỉ phát câu của sáu luật trong phiếu, không tạo luật mới, không nêu tên người
hay so người với người. Một luật có thể hiện nhiều dòng cho nhiều thứ/kênh.

| Mã | Điều kiện bật | Con số được liên kết trên trang |
|---|---|---|
| R1 | Doanh thu giảm từ 10% | Tổng doanh thu, chênh lệch, tiền kỳ trước cùng độ dài. |
| R2 | Một kênh giảm từ 20% | Tiền kênh và tiền kênh của kỳ trước. |
| R3 | Một thứ còn dùng ít hơn số ngày muốn đủ | Số còn, mức dùng và gợi ý mua của thứ ấy cho 3 ngày. |
| R4 | Có ngày POS khai số người dưới tối thiểu | Số ngày và chi tiết POS/tối thiểu từng ngày. |
| R5 | Có ngày chưa nhập số tối thiểu | Số ngày và chi tiết các ngày chưa có mốc. |
| R6 | Có ngày chưa đối soát | Số ngày và trạng thái đối soát từng ngày. |

Luật không bật không hiện câu. Các kỳ có ít nhất hai mã luật bật và không
bật hết cả sáu. Đây vẫn là danh sách chờ chủ quán duyệt, không phải quyết
định nghiệp vụ của người thi công.

## Bố cục và thao tác

Giữ màu xanh, nền giấy, font hệ thống và thanh điều hướng của nền. Trên máy
tính điều hướng bên trái; trên điện thoại ở đáy màn hình. Dưới 600px, nội
dung, chỉ số, biểu mẫu và số đếm từng người xếp một cột. Bảng cũ và bảng mã
ngắt dòng. Ba nút kỳ cạnh nhau, dùng bàn phím được và có `aria-pressed`;
tiêu đề kỳ thông báo thay đổi bằng `aria-live`. Các mục căn cứ từng ngày
mở/đóng bằng `details`; liên kết đề xuất trỏ tới số hiện sẵn ngoài `details`.
