# Các khối giao diện của trang Tổng quan

Bản thiết kế nằm ở [tong-quan.html](tong-quan.html), mở trực tiếp từ file và
không kết nối hệ thống. Phần tổng kết theo kỳ dùng **số liệu minh hoạ**; phần
phục vụ giữ bản chụp từ máy phát triển ngày 16/11/2026 lúc 16:21:23 (giờ Việt
Nam). Đường dẫn và các khối giao diện thật vẫn do
[01-khung-fe.md](../../../01-khung-fe.md) cùng `fe/` nắm.

## Tổng kết theo kỳ

Cập nhật 2026-12-01 theo phiếu việc T-388 do Claude giao: bộ chọn *Hôm nay ·
Tuần trước · Tháng trước* mặc định ở *Hôm nay*. Ba bộ số cố định nằm trong object
`periodData` ngay trong HTML; JavaScript thuần cập nhật tiêu đề, tóm tắt và
cả bảy khối khi đổi kỳ. Không tải thư viện, không đọc API hay lưu dữ liệu.

Ngày minh hoạ là 01/12/2026; tuần là 23–29/11/2026 (thứ Hai đến Chủ nhật);
tháng là 11/2026 — tức tuần và tháng đã trọn trước ngày đang xem, nên nút ghi
*Tuần trước*, *Tháng trước* (Claude đổi từ *Tuần này*, *Tháng này* khi duyệt). Đây là các kỳ mẫu đủ 1, 7 và 30
ngày, không tự xác định tuần/tháng hiện tại theo đồng hồ. Tiêu đề và lời dẫn
trên trang nói rõ kỳ thực tế đang minh hoạ.

| Mã `data-component` | Tên tiếng Việt khi bật công tắc | Nội dung |
|---|---|---|
| `BoChonKy` | Bộ chọn kỳ | Ba nút chọn ngày, tuần và tháng minh hoạ. |
| `TomTatKy` | Tóm tắt kỳ | Ba câu về tiền bán, điểm đáng chú ý và việc cần làm. |
| `DoanhThuKy` | Doanh thu trong kỳ | Tổng tiền, đơn, năm kênh, so kỳ trước và món bán chạy. |
| `NguyenLieuDaDung` | Nguyên liệu đã dùng | Lượng ghi dùng theo tên và đơn vị. |
| `NguyenLieuConThieu` | Nguyên liệu còn thiếu | Số còn cuối kỳ, mức tối thiểu đề xuất và số lần hết. |
| `CanMuaThem` | Cần mua thêm | Lượng bù và ước tiền; chủ quán quyết. |
| `NguoiLamTrongKy` | Người làm trong kỳ | Số người khác nhau và giờ công theo bốn vai. |
| `HieuQuaCongViec` | Hiệu quả công việc | Bốn chỉ số có công thức và nhãn chờ chốt. |
| `DeXuatCaiThien` | Đề xuất cải thiện | Bốn gợi ý có liên kết tới số liệu làm căn cứ. |

### Số liệu và nguồn đối chiếu

- [Tổng kết](../tong-ket/tong-ket.html) cung cấp kiểu nút chọn kỳ, khối tiền và
  mức nền mỗi ngày: 6.480.000 đ sau hoàn, 216 suất, 24 giờ công. Tuần/tháng lần
  lượt nhân 7/30 cho tiền, đơn, suất, lượng dùng và giờ công. Các tỷ lệ có thể
  giữ nguyên khi tử và mẫu cùng tăng; số người vẫn là bốn người khác nhau.
- `master_plan/shop-facts.md` §2 cung cấp năm kênh. Chữ trên trang lần lượt là
  Web giao hàng (`delivery`), Web đến lấy (`pickup`), Quét QR tại bàn
  (`qr_table`), Nhân viên đặt hộ tại quán (`staff_pos`), Đặt trước qua điện
  thoại (`phone_preorder`). Tiền chia năm kênh là minh hoạ, không định nghĩa
  cách phân bổ tiền của phiên bàn. Hai kênh tại bàn cộng 4.380.000 đ/ngày
  sau hoàn, khớp 4.440.000 đ trừ 60.000 đ của Tổng kết; đến lấy và điện thoại
  cộng 1.260.000 đ; giao hàng 840.000 đ. Đơn đếm lượt đặt, không phải hoá đơn.
- `master_plan/shop-facts.md` §4.3 cung cấp tên món bán chạy Combo “Đầy đủ”
  trứng chín. Không thêm hoặc đặt lại giá bán món. Những tên món của bản chụp
  cũ được giữ nguyên.
- [Tổng kết](../tong-ket/tong-ket.html) cung cấp tên, đơn vị và giá mua minh
  hoạ: Bột gạo 30.000 đ/kg, Thịt heo 100.000 đ/kg, Trứng 3.000 đ/quả, Giò
  120.000 đ/kg, Hành khô 50.000 đ/kg, Rau thơm 50.000 đ/kg. Bảng mua bù chỉ
  dùng Bột gạo, Trứng và Hành khô. Trứng/quả và Giò/kg cũng có trong
  [Nguyên liệu](../nguyen-lieu/nguyen-lieu.html); Bột gạo, Thịt heo và Hành
  khô có ở [Khoản chi](../khoan-chi/khoan-chi.html). Không đổi đơn vị của
  bản chụp cũ (ví dụ Trứng/vỉ và Giò/cái), không tự quy đổi chúng.
- `master_plan/shop-facts.md` §3 và [Nhân viên](../nhan-vien/nhan-vien.html)
  cung cấp bốn vai: Người đứng quầy, Người tráng bánh, Người gấp bánh,
  Người canh & dọn. Mẫu giữ cùng bốn người trong cả ba kỳ; giờ công gồm
  chuẩn bị và dọn dẹp, không đặt thêm giờ mở cửa hay vai đi giao riêng.

Số tồn chỉ là số tại mốc cuối kỳ; không nhân số tồn theo ngày. Các mức tối
thiểu (10 kg bột, 30 quả trứng, 1 kg hành khô), số lần hết, đơn, món bán chạy,
thời gian ra món và hao hụt đều là giả định để duyệt bố cục. Lượng mua bù =
max(0, tối thiểu minh hoạ − còn); tổng ước tiền cộng đúng từng dòng, chưa là
khoản chi. Trang ghi **gợi ý, chủ quán quyết**, mức tối thiểu chờ chốt.

Bốn chỉ số hiệu quả đều ghi **cách tính đề xuất, chờ chủ quán chốt** ngay dưới
công thức: doanh thu / tổng giờ công; đơn / người khác nhau; tổng phút từ xác
nhận đến món đầu ra / đơn có đủ mốc; kg bột hao hụt / kg bột đã dùng × 100.
Lượng đã dùng có gồm phần hao minh hoạ; không gộp kg và quả để tính tỷ lệ.
So kỳ trước lấy chênh lệch tổng doanh thu / doanh thu kỳ trước × 100; tháng
10 có 31 ngày, tháng 11 có 30 ngày nên chênh lệch tổng không nói riêng năng
suất mỗi ngày. Mỗi đề xuất liên kết tới con số đang hiển thị, không đặt luật
đổi giá, giờ bán hay lương.

## Thông tin hiện có được giữ

Phần *Bản chụp phục vụ · 16/11/2026* ghi mốc riêng và không đổi theo bộ chọn
kỳ. Nó giữ số bàn đang phục vụ; *Đã ra* và *Còn thiếu*, mỗi bảng có mười một
dòng tại quán đúng thứ tự, kể cả những tên xuất hiện hai lần, cùng nhóm giao
hàng trực tuyến đang trống. Tiếp đó là tiến độ bán, tiền bán tạm tính và số
người đang làm. Các lý do chưa có số liệu giữ nguyên, không thay bằng số mẫu.

Phần *Còn thiếu gì* giữ cả ba mươi nguyên liệu, trạng thái thiếu người và mười
món với số khách đặt và đã ra. Không gắn thêm đơn vị cho mục nguồn chưa có đơn
vị. Biểu mẫu *Số tối thiểu của ngày* vẫn thử nhập được và không lưu dữ liệu.

Các mã cũ vẫn giữ trong bảng cuối HTML: `KhungChuQuan`, `ThanhDieuHuong`,
`NhomDieuHuong`, `TrangTongQuan`, `DauTrang`, `DaiCanDeY`, `TheSo`,
`BangDuLieu`, `HuyHieuTrangThai`, `FormToiThieu`.

## Bố cục và tên khối

Giữ màu xanh, nền giấy, font hệ thống và thanh điều hướng của trang cũ. Trên
máy tính điều hướng ở bên trái; trên điện thoại ở đáy màn hình. Dưới 600px,
các khối nội dung và chỉ số xếp một cột; bảng cũ và bảng mã ngắt dòng để vừa
390px. Bộ chọn kỳ vẫn là ba nút cạnh nhau, dùng bàn phím được và có
`aria-pressed`; tiêu đề kỳ thông báo thay đổi qua `aria-live`.

Công tắc *Hiện tên các khối* mặc định tắt, bật lên thì mỗi khối mới hiện tên
tiếng Việt. Mã PascalCase không dấu nằm ở `data-component`; bảng mã cuối
trang mặc định đóng và liệt kê cả mã cũ lẫn mã mới.
