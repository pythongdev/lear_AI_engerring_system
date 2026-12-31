# Đứng quầy

Tám kịch bản cho người đứng quầy: nhận ca, chạy giờ đông, đem ra từng phần, thu tiền lẻ nhiều cách, xử lý đơn web, mất kết
nối. Trừ bước đăng nhập, mọi việc làm ở `/chu-quan/van-hanh`, trang duy nhất dưới `/chu-quan/` mà người đứng quầy mở được.
Cách mở các cửa sổ, cách đọc hình và phiếu kiểm nằm ở [README.md](README.md).

| Mã | Kịch bản |
|---|---|
| [QUAY-1](#quay-1) | Đầu buổi nhận ca, và khi quên nhận ca |
| [QUAY-2](#quay-2) | Một bàn đi hết năm bước |
| [QUAY-3](#quay-3) | Giờ đông, sáu bàn cùng lúc |
| [QUAY-4](#quay-4) | Đem ra một phần, khách xin tính tiền sớm |
| [QUAY-5](#quay-5) | Khách trả nhiều cách, còn thiếu thì ghi nợ |
| [QUAY-6](#quay-6) | Ba đơn web cùng tới |
| [QUAY-7](#quay-7) | Máy quầy mất kết nối |
| [QUAY-8](#quay-8) | Người đứng quầy thử mở trang của chủ quán |

<a id="quay-1"></a>
## QUAY-1. Đầu buổi nhận ca, và khi quên nhận ca

**Bạn đóng vai:** người đứng quầy vừa tới quán.

**Chuẩn bị:** cửa sổ quầy chưa đăng nhập. Đang đăng nhập thì bấm **Đăng xuất**.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Mở `/nhan-vien/dang-nhap`, gõ tài khoản đứng quầy, đánh dấu **Đăng nhập tại quầy (bắt đầu đứng quầy)**, bấm **Đăng nhập**. | Máy vào trang quầy. |
| 2 | Quầy | Mở `/chu-quan/van-hanh`. | Góc trên ghi **Người đứng quầy · đang đứng quầy**. Dưới tên trang ghi **Đang nhận tín hiệu**. |
| 3 | Quầy | Bấm **Đăng xuất**. | Về trang đăng nhập. |
| 4 | Quầy | Đăng nhập lại nhưng cố ý quên đánh dấu, rồi mở `/chu-quan/van-hanh`. | Trang không đọc được bàn nào: **Chưa ai nhận ca quầy trên máy này nên đơn hẹn chưa tự xuống bếp được. Hãy nhận ca quầy.** Chỗ nào không đọc được thì ghi **Bạn chưa đứng quầy. Hãy nhận ca quầy rồi đọc lại.** |
| 5 | Quầy | Đăng xuất, đăng nhập lại có đánh dấu. | Trang chạy bình thường như bước 2. |

![Đăng nhập có đánh dấu, trang chạy, và trang khi quên đánh dấu](hinh/quay-1.webp)

**Đạt khi:** quên nhận ca thì thấy ngay, không phải tới lúc có khách mới biết.

<a id="quay-2"></a>
## QUAY-2. Một bàn đi hết năm bước

**Bạn đóng vai:** người đứng quầy mới, học một bàn từ đầu tới cuối.

**Chuẩn bị:** Bàn 3 trống. Nhờ người khác gọi món ở `/ban/3`, hoặc tự gọi như bước 1 tới 3 của [KTQ-1](01-khach-tai-quan.md#ktq-1).

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Nhìn thẻ **Bàn 03**. | Năm bước nằm ngang: **Gọi món**, **Duyệt đơn**, **Ra món**, **Thu tiền**, **Dọn bàn**. Bước đang làm được tô màu. |
| 2 | Quầy | Bấm **Duyệt**. | Bàn sang bước **Ra món**. |
| 3 | Quầy | **Bắt đầu phục vụ**, bấm hết **Xong**, đóng ngăn, **Đem ra**. | Bàn sang bước **Thu tiền**. |
| 4 | Quầy | **Tính tiền**, **Thu tiền**, **Tất cả tiền mặt**, **Xác nhận đã thu**. | Bàn sang bước **Dọn bàn**. |
| 5 | Quầy | **Đã dọn**. | Bàn trống lại. |

![Duyệt, báo bếp xong, đem ra](hinh/ktq-1b.webp)

![Tính tiền, thu tiền](hinh/ktq-1c.webp)

**Đạt khi:** ở bước nào người mới cũng tìm ra nút phải bấm ngay trên thẻ bàn, không phải hỏi.

<a id="quay-3"></a>
## QUAY-3. Giờ đông, sáu bàn cùng lúc

**Bạn đóng vai:** người đứng quầy lúc quán đông.

**Chuẩn bị:** dựng sáu bàn, theo thứ tự này. Mất khoảng mười phút, nhưng chỉ dựng một lần.

| Bàn | Khách gọi | Quầy làm tới đâu |
|---|---|---|
| 15 | 1 Giò bán rời, 1 canh | Thu tiền xong, chưa bấm **Đã dọn** |
| 14 | 1 Giò bán rời, 1 canh | Bấm **Tính tiền**, chưa thu |
| 13 | 2 Giò bán rời, 1 canh | Chỉ duyệt |
| 10 | 2 Đầy đủ trứng chín, 2 canh | Chỉ duyệt |
| 1 | 1 Suất giò, 1 canh | Chưa duyệt |
| 8 | 10 Bánh cuốn | Chưa duyệt |

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Dựng sáu bàn như bảng trên. | Sáu thẻ bàn ở mục **Từng bàn**. |
| 2 | Quầy | Kéo lên đầu trang, đọc. | Năm ô Thịt, Mộc nhĩ, Trứng, Chay, Giò, và dòng **Làm trước: Bàn 15**, lý do là dọn bàn. |
| 3 | Quầy | Bấm nút tròn **Sơ đồ**. | Cả 15 bàn chia bốn nhóm: **Chưa có đơn**, **Chờ duyệt**, **Đang phục vụ**, **Phục vụ xong**. Bấm một bàn thì nhảy tới thẻ bàn ấy. |
| 4 | Quầy | Đóng sơ đồ, bấm **Theo lượt gọi**. | Các lượt xếp theo giờ gửi, Bàn 13 đứng trước Bàn 10. |
| 5 | Quầy | Quay lại **Theo bàn**, ở thẻ Bàn 08 bấm **Cộng thử**. | **Cộng thử đơn 6 (Bàn 08): bếp thiếu từ 0 lên 10 (+10).** Số đơn trên máy bạn sẽ khác. Lượt vẫn chờ duyệt, chưa ghi gì. |
| 6 | Quầy | Khách Bàn 10 vội: ở thẻ Bàn 10 bấm **Việc khác**, **Làm gấp lượt 1**. | **Đã đánh dấu gấp lượt 1 của Bàn 10.** Trong **Theo lượt gọi**, Bàn 10 lên đầu. |

![Đầu trang, sơ đồ bàn, danh sách theo lượt gọi](hinh/quay-3a.webp)

![Cộng thử và làm gấp](hinh/quay-3b.webp)

**Đạt khi:** nhìn đầu trang là biết làm bàn nào trước, và nhận thêm bàn hay không thì thử được trước khi duyệt.

<a id="quay-4"></a>
## QUAY-4. Đem ra một phần, khách xin tính tiền sớm

**Bạn đóng vai:** người đứng quầy, khách Bàn 10 mới nhận một miếng giò thì phải đi gấp.

**Chuẩn bị:** Bàn 10 trống. Làm sau QUAY-3 thì thu tiền và dọn Bàn 10 trước, hoặc dùng bàn khác.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách, quầy | Khách gọi 2 **Giò bán rời** và một bát canh. Quầy duyệt, bấm hết **Xong**, chưa đem ra. | Cả đơn 18.000đ. |
| 2 | Quầy | Bấm **Việc khác**, **Chọn số đem ra**, ở dòng Giò chọn 1, bấm **Đem ra**. | **Đã ghi đem ra 1 cái cho Bàn 10: 1 giò.** |
| 3 | Quầy | Đọc thẻ. | Thẻ ghi **1/2**, và **Thu lúc này 9.000đ · cả đơn 18.000đ**. Máy khách cũng ghi **Quán chỉ thu tiền món đã ra, hiện là 9.000đ.** |
| 4 | Quầy | Bấm **Việc khác**, **Tính tiền**, đọc câu hỏi, chọn nút có chữ **tính tiền luôn**. | Máy hỏi trước: **Tính tiền thì phần ấy bị bỏ, bếp dừng làm và không thu tiền phần ấy.** Chọn xong, phải thu 9.000đ. |
| 5 | Quầy | Bấm **Thu tiền**, thu như thường. | **Đã thu 9.000đ và đóng Bàn 10. Bàn đang chờ dọn.** |

![Chọn số đem ra, thẻ còn thiếu, máy hỏi trước khi bỏ món](hinh/quay-4.webp)

**Đạt khi:** khách chỉ trả tiền món đã nhận, và máy không tự bỏ món khi chưa hỏi quầy.

<a id="quay-5"></a>
## QUAY-5. Khách trả nhiều cách, còn thiếu thì ghi nợ

**Bạn đóng vai:** người đứng quầy, khách quen Bàn 8 đưa một ít tiền mặt, chuyển khoản một ít, thiếu 10.000đ.

**Chuẩn bị:** Bàn 8 trống. Khách gọi 2 **Đầy đủ trứng chín** và 2 bát canh, quầy phục vụ xong.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Bấm **Tính tiền**, **Thu tiền**. | **Phải thu 60.000đ**. |
| 2 | Quầy | **Tiền mặt (đồng)** gõ 30000, **Chuyển khoản (đồng)** gõ 20000, bấm **Xác nhận đã thu**. | Máy không cho thu: **Tiền mặt, chuyển khoản và nợ cộng lại chưa bằng số phải thu (sau giảm giá).** |
| 3 | Quầy | **Cho nợ (đồng)** gõ 10000, điền **Tên người nợ**, bấm **Xác nhận đã thu**. | Ngăn đóng lại. |
| 4 | Quầy | Nhìn thông báo. | **Đã thu 30.000đ tiền mặt và 20.000đ chuyển khoản, ghi nợ 10.000đ. Đã đóng Bàn 08, bàn đang chờ dọn.** |

Lúc khách quay lại trả nợ thì chưa có màn nào để ghi, xem [README.md](README.md#chua-lam-duoc).

![Chưa đủ tiền thì bị chặn, đủ ba phần thì thu được](hinh/quay-5.webp)

**Đạt khi:** tiền mặt, chuyển khoản và nợ cộng lại luôn bằng số phải thu, và khoản nợ nào cũng có tên.

<a id="quay-6"></a>
## QUAY-6. Ba đơn web cùng tới

**Bạn đóng vai:** người đứng quầy, ba khách đặt web gần như một lúc.

**Chuẩn bị:** đặt ba đơn ở `/dat-mon`, cách đặt như [KOL-1](02-khach-online.md#kol-1) và [KOL-2](02-khach-online.md#kol-2).

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Đơn thứ nhất giao tận nơi, 2 **Suất trứng tái** và 2 canh. Đơn thứ hai đến lấy sau 15 phút, 2 **Bánh trứng chín** và 1 canh. Đơn thứ ba đến lấy 9:30 sáng mai, 10 **Bánh cuốn** và 2 canh. | Quầy thấy **3 đơn chờ duyệt**: 50.000đ, 18.000đ, 40.000đ. |
| 2 | Quầy | Đọc từng đơn, đơn đến lấy có ghi giờ hẹn, bấm **Duyệt** từng đơn. | Ba đơn chuyển sang nhóm **3 đơn đang làm**. |
| 3 | Quầy | Đọc nhóm ấy. | Đơn hẹn sáng mai ghi **chưa xuống bếp**. Hai đơn kia ghi bếp còn bao nhiêu việc. |
| 4 | Quầy | Ở đơn đến lấy sau 15 phút, bấm **Gấp**. Xong bấm **Bỏ gấp**. | Đơn ấy lên đầu, có nhãn **Gấp**. Bỏ gấp thì về chỗ cũ. |

![Ba đơn chờ duyệt, ba đơn đang làm, một đơn gấp](hinh/quay-6.webp)

**Đạt khi:** quầy phân biệt được đơn làm ngay với đơn để mai, và đẩy được đơn vội lên trước.

<a id="quay-7"></a>
## QUAY-7. Máy quầy mất kết nối

**Bạn đóng vai:** người đứng quầy, mạng của quán chập chờn.

**Chuẩn bị:** có ít nhất một bàn đang mở để thấy số cũ còn trên màn.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Để trang Vận hành mở. | **Đang nhận tín hiệu**. |
| 2 | Quầy | Ở cửa sổ đang chạy `make dev`, bấm Ctrl+C. Thử bằng điện thoại thì tắt Wi-Fi. | **Đang nối lại…**, kèm câu **Máy tự nối lại. Số trên màn có thể đã cũ.** Bàn vẫn còn trên màn. |
| 3 | Quầy | Chạy lại `make dev`, hoặc bật lại Wi-Fi. Không tải lại trang. | Màn tự về **Đang nhận tín hiệu**. |

Đang mất kết nối mà chuyển sang cửa sổ khác rồi quay lại thì có thể cả trang biến mất, chỉ còn câu **Không nối được máy chủ**. Đó là lỗi, đã có
[T-615](../../../work/backlog.md#t-615); tải lại trang là về.

Chế độ *Offline* trong công cụ F12 của trình duyệt không cắt được kết nối đang mở, nên đừng dùng nó cho kịch bản này.

![Mất kết nối và tự nối lại](hinh/quay-7.webp)

**Đạt khi:** quầy biết số trên màn đang cũ, và có mạng lại thì không phải làm gì.

<a id="quay-8"></a>
## QUAY-8. Người đứng quầy thử mở trang của chủ quán

**Bạn đóng vai:** người đứng quầy tò mò muốn xem quán lãi bao nhiêu.

**Chuẩn bị:** cửa sổ quầy đã nhận ca.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Đang ở trang Vận hành. | Không có đường dẫn nào sang Tổng kết hay Khoản chi. |
| 2 | Quầy | Gõ thẳng `/chu-quan/tong-ket` lên thanh địa chỉ. | Máy đưa về trang **Quầy**, không hiện số tiền nào. |

Thử tiếp với `hom-nay`, `khoan-chi`, `san-pham`, `menu-gia`, `combo`, `topping`, `nhan-vien`, `giao-viec`, `dao-tao`: trang nào
cũng phải đưa về như vậy.

![Gõ địa chỉ Tổng kết, máy đưa về trang Quầy](hinh/quay-8.webp)

**Đạt khi:** người đứng quầy không xem được tiền bán, tiền lãi, tiền công và không sửa được giá.
