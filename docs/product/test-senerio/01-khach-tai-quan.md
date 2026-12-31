# Khách tại quán

Mười kịch bản cho người ngồi ăn ở quán: đi một mình, đi một nhóm, gọi thêm, bị từ chối, phàn nàn, mất mạng. Bạn làm
khách ở một cửa sổ, rồi đổi sang cửa sổ quầy để làm phần của quán. Cách mở các cửa sổ, cách đọc hình và phiếu kiểm nằm ở
[README.md](README.md).

Trong file này, **quầy phục vụ xong một lượt** nghĩa là làm ba bước 4, 5, 6 của KTQ-1: duyệt, báo bếp xong, đem ra.

| Mã | Kịch bản |
|---|---|
| [KTQ-1](#ktq-1) | Đi ăn một mình, từ lúc quét mã tới lúc bàn dọn xong |
| [KTQ-2](#ktq-2) | Ba người một bàn, mỗi người một điện thoại |
| [KTQ-3](#ktq-3) | Đang ăn thì gọi thêm |
| [KTQ-4](#ktq-4) | Quầy vừa tính tiền thì khách gọi thêm |
| [KTQ-5](#ktq-5) | Quầy từ chối một lượt gọi |
| [KTQ-6](#ktq-6) | Khách mới ngồi vào bàn chưa dọn |
| [KTQ-7](#ktq-7) | Ăn xong khách phàn nàn |
| [KTQ-8](#ktq-8) | Khách không có điện thoại, quầy gọi hộ |
| [KTQ-9](#ktq-9) | Mất mạng đúng lúc gửi món |
| [KTQ-10](#ktq-10) | Khách muốn bỏ món, đổi bàn |

<a id="ktq-1"></a>
## KTQ-1. Đi ăn một mình, từ lúc quét mã tới lúc bàn dọn xong

**Bạn đóng vai:** khách đi một mình, ngồi Bàn 3. Phần của quán thì đổi sang cửa sổ quầy.

**Chuẩn bị:** Bàn 3 đang trống. Các kịch bản sau đều dựa vào đường đi này, nên làm nó trước.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Mở `/ban/3`, giống như quét mã dán ở bàn. Ở **Đầy đủ trứng chín**, bấm dấu **+**. | Đầu trang ghi **Bàn 3**. Nút giỏ tròn ở góc dưới bên phải ghi **30k**, huy hiệu nhỏ trên nút ghi số món là **1**. |
| 2 | Khách | Kéo xuống **Canh bánh cuốn**, bấm **+** ở dòng **Ít rau**. | Số cạnh **Ít rau** lên 1. Tiền không đổi, vì canh 0đ. |
| 3 | Khách | Chạm nút giỏ, đọc ngăn **Xem lại**, bấm **Gửi bếp**. | Giỏ ghi **Tổng tạm tính** 30.000đ. Gửi xong, trang ghi **Bàn 3 đã gọi 1 lượt** và **Đang chờ quầy duyệt lượt vừa gửi**. |
| 4 | Quầy | Ở thẻ **Bàn 03**, bấm **Duyệt**. | **Đã duyệt lượt 1 của Bàn 03.** Thẻ sang bước **Ra món**. |
| 5 | Quầy | Bấm **Bắt đầu phục vụ**, rồi bấm **Xong** ở từng dòng, giống như bếp vừa báo làm xong. Hết dòng thì đóng ngăn. | **Bếp không còn việc chờ của bàn này.** |
| 6 | Quầy | Bấm **Đem ra 7**. Bảy thứ là 5 cái bánh, trứng, giò, cộng canh và nước chấm. | Thẻ ghi **5/5**. Máy khách ghi **Bàn bạn đã nhận đủ món**, **Tạm tính cả bữa** 30.000đ. |
| 7 | Quầy | Bấm **Tính tiền**. | **Bàn 03 chờ thanh toán: phải thu 30.000đ.** |
| 8 | Quầy | Bấm **Thu tiền**, bấm **Tất cả tiền mặt**, rồi **Xác nhận đã thu**. | **Đã thu 30.000đ và đóng Bàn 03. Bàn đang chờ dọn.** |
| 9 | Quầy | Dọn xong thì bấm **Đã dọn**. | **Bàn 03 đã dọn, bàn trống lại.** Trong khoảng 15 giây, máy khách ghi **Quầy đã đóng bữa này. Cảm ơn bạn đã ăn ở quán.** |

Thẻ món ghi 26.000đ mà giỏ ghi 30.000đ là đúng: 26.000đ là giá khi chọn nhân chay, còn máy chọn sẵn nhân thịt, cộng
1.000đ cho mỗi suất bánh có nhân, ở đây là bốn suất.

![Khách chọn món, xem giỏ, gửi bếp](hinh/ktq-1a.webp)

![Quầy duyệt, báo bếp xong, đem ra](hinh/ktq-1b.webp)

![Khách thấy đủ món, quầy tính tiền và thu tiền](hinh/ktq-1c.webp)

**Đạt khi:** giỏ của khách, trang của khách và màn của quầy cùng ghi 30.000đ, và cuối cùng Bàn 03 trống lại.

<a id="ktq-2"></a>
## KTQ-2. Ba người một bàn, mỗi người một điện thoại

**Bạn đóng vai:** An, Bình và Chi ngồi chung Bàn 5, mỗi người tự gọi phần của mình.

**Chuẩn bị:** Bàn 5 trống. Không có ba điện thoại thì mở ba thẻ trình duyệt cùng vào `/ban/5`; giỏ của mỗi thẻ riêng nhau.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Cả ba | Mở `/ban/5` trên ba máy. | Cả ba đều ghi **Bàn 5**. |
| 2 | An | Chọn **Suất giò** và một bát canh **Ít rau**, chạm nút giỏ, **Gửi bếp**. | Giỏ của An 25.000đ. |
| 3 | Bình | Chọn 5 **Bánh cuốn**, cố ý quên canh, chạm nút giỏ. | Máy nhắc **Chưa chọn canh. Canh bánh cuốn miễn phí — bạn có muốn lấy không?** Bấm **Không lấy canh, vẫn gửi**. Giỏ của Bình 20.000đ. |
| 4 | Chi | Chọn **Suất trứng tái** và một bát canh **Nhiều rau**, gửi. | Giỏ của Chi 25.000đ. |
| 5 | Quầy | Ở thẻ **Bàn 05**, bấm **Duyệt** ba lần. | Một bàn, ba lượt riêng. Duyệt đủ thì thẻ ghi **Cả đơn 70.000đ**. |
| 6 | Cả ba | Nhìn lại trang của mình. | Cả ba máy ghi **Bàn 5 đã gọi 3 lượt** và tạm tính 70.000đ. |
| 7 | Quầy | Phục vụ xong ba lượt, bấm **Tính tiền**, **Thu tiền**, **Tất cả chuyển khoản**, **Xác nhận đã thu**. | **Đã thu 70.000đ và đóng Bàn 05. Bàn đang chờ dọn.** |
| 8 | Quầy | Bấm **Đã dọn**. | Cả ba máy tự báo **Quầy đã đóng bữa này**, không ai phải tải lại trang. |

![Hai điện thoại tự gọi, quầy thấy ba lượt của một bàn](hinh/ktq-2a.webp)

![Duyệt đủ ba lượt, máy khách thấy đủ, cả bàn trả một lần](hinh/ktq-2b.webp)

**Đạt khi:** cả bàn chỉ có một hoá đơn 70.000đ, và không ai thấy món người khác đang chọn dở.

<a id="ktq-3"></a>
## KTQ-3. Đang ăn thì gọi thêm

**Bạn đóng vai:** khách ở Bàn 6 đã nhận đủ món, muốn ăn thêm.

**Chuẩn bị:** Bàn 6 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách, quầy | Khách gọi **Suất giò** và một bát canh. Quầy phục vụ xong lượt ấy. | Máy khách ghi **Bàn bạn đã nhận đủ món**, tạm tính 25.000đ. |
| 2 | Khách | Bấm **Gọi thêm**. | Trang chạy xuống thực đơn. |
| 3 | Khách | Chọn 2 **Bánh cuốn**, chạm nút giỏ, **Không lấy canh, vẫn gửi**. | **Bàn 6 đã gọi 2 lượt**. Tạm tính vẫn 25.000đ, kèm câu **Chưa gồm lượt đang chờ quầy duyệt.** |
| 4 | Quầy | Ở thẻ **Bàn 06**, bấm **Duyệt**. | Lượt 2 mang nhãn **Gọi thêm**, 8.000đ, vẫn nằm trong thẻ Bàn 06. |
| 5 | Quầy | Bấm **Báo bếp xong**, bấm **Xong** ở từng dòng, đóng ngăn, bấm **Đem ra**. | Thẻ ghi **7/7**. |
| 6 | Khách | Nhìn lại trang. | **Bàn bạn đã nhận đủ món**, tạm tính 33.000đ. |
| 7 | Quầy | Bấm **Tính tiền**, **Thu tiền**, thu như KTQ-1. | Phải thu 33.000đ, một lần cho cả hai lượt. |

![Khách bấm Gọi thêm, quầy duyệt lượt 2, khách thấy tiền cả bữa](hinh/ktq-3.webp)

**Đạt khi:** hai lượt gọi chung một hoá đơn 33.000đ, và khách biết lượt nào đã được nhận.

<a id="ktq-4"></a>
## KTQ-4. Quầy vừa tính tiền thì khách gọi thêm

**Bạn đóng vai:** khách ở Bàn 2, gọi thêm đúng lúc quầy đang chờ thu tiền.

**Chuẩn bị:** Bàn 2 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách, quầy | Khách gọi **Đầy đủ trứng tái** và một bát canh. Quầy phục vụ xong, bấm **Tính tiền**, khoan thu. | Thẻ **Bàn 02** ghi **Chờ thanh toán**, phải thu 30.000đ. |
| 2 | Khách | Gửi thêm 2 **Bánh cuốn**. | **Bàn 2 đã gọi 2 lượt**, kèm câu **Chưa gồm lượt đang chờ quầy duyệt.** |
| 3 | Quầy | Bấm **Tính tiền** lần nữa, rồi chọn **Duyệt rồi chờ ra món**. | Máy không tính ngay mà hỏi: **Còn 1 lượt khách gửi mà quán chưa trả lời.** Chọn xong, máy ghi **Bàn 02 chờ ra món, chưa tính tiền.** |
| 4 | Quầy | Bấm **Báo bếp xong**, bấm hết **Xong**, đóng ngăn, bấm **Đem ra**. | Thẻ ghi **7/7**. |
| 5 | Quầy | Bấm **Tính tiền**. | Phải thu 38.000đ. |
| 6 | Khách, quầy | Làm lại một lần ở bàn khác, đến bước 3 thì chọn **Không nhận, tính tiền luôn**. | Bàn trở về số tiền cũ, máy khách chỉ còn lượt cũ. |

![Khách gửi thêm, máy hỏi quầy, tiền tính lại](hinh/ktq-4.webp)

**Đạt khi:** quầy không thể thu tiền mà bỏ sót lượt khách vừa gửi.

<a id="ktq-5"></a>
## KTQ-5. Quầy từ chối một lượt gọi

**Bạn đóng vai:** khách ở Bàn 7 bấm nhầm 20 cái bánh.

**Chuẩn bị:** Bàn 7 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Mở `/ban/7`, chọn 20 **Bánh cuốn** và một bát canh, gửi. | Trang chờ quầy duyệt. |
| 2 | Quầy | Ở thẻ **Bàn 07**, bấm **Từ chối**. | Lượt ấy 80.000đ. Máy hỏi lại: **Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?** |
| 3 | Quầy | Bấm **Xác nhận từ chối**. | **Đã từ chối lượt 1 của Bàn 07.** |
| 4 | Khách | Để yên trang khoảng 15 giây, đừng tải lại, vì tải lại thì câu báo mất. | **Quầy không nhận lượt gọi của bàn.** Dưới đó là món bị từ chối và câu **Lượt ấy không tính tiền.** |
| 5 | Khách | Chọn **Suất giò** và một bát canh, gửi lại. | Quầy thấy một lượt mới 25.000đ ở Bàn 07. |

![Quầy từ chối, máy hỏi lại, khách được báo](hinh/ktq-5.webp)

**Đạt khi:** khách biết lượt nào bị từ chối, biết là không mất tiền, và gọi lại được ngay.

<a id="ktq-6"></a>
## KTQ-6. Khách mới ngồi vào bàn chưa dọn

**Bạn đóng vai:** khách mới ngồi xuống Bàn 4 khi khách trước vừa đi.

**Chuẩn bị:** Bàn 4 vừa thu tiền xong, quầy chưa bấm **Đã dọn**. Cách nhanh nhất: gọi một món ở `/ban/4` rồi làm tới bước 8 của
KTQ-1.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Nhìn thẻ **Bàn 04**, khoan bấm **Đã dọn**. | **Chờ dọn**, **Đã thu tiền · bàn chờ dọn.** |
| 2 | Khách mới | Mở `/ban/4`, chọn 1 **Bánh cuốn**, gửi. | **Bàn vừa thanh toán xong, quán đang dọn. Muốn gọi thêm, bạn vui lòng báo nhân viên.** Giỏ còn nguyên. |
| 3 | Quầy | Bấm **Đã dọn**. | **Bàn 04 đã dọn, bàn trống lại.** |
| 4 | Khách mới | Chạm nút giỏ rồi gửi lại. | Lần này gửi được. Quầy thấy Bàn 04 có **Lượt 1** mới, 4.000đ. |

![Bàn chờ dọn, khách mới bị chặn, dọn xong thì gửi được](hinh/ktq-6.webp)

**Đạt khi:** món của khách mới không lọt vào hoá đơn của khách cũ.

<a id="ktq-7"></a>
## KTQ-7. Ăn xong khách phàn nàn

**Bạn đóng vai:** khách ở Bàn 9 chê bánh nguội, rồi người đứng quầy ghi lại, rồi chủ quán đọc.

**Chuẩn bị:** Bàn 9 trống. Mở thêm cửa sổ chủ quán.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách, quầy | Khách gọi **Suất trứng chín** và một bát canh. Quầy phục vụ xong. | Trang khách có mục **Chấm bữa ăn**, câu hỏi **Bạn thấy bữa ăn thế nào?** |
| 2 | Khách | Bấm ngôi sao thứ hai. | Hai ngôi sao đầu sáng lên. **Bạn đã chấm 2 sao. Bấm sao khác để chấm lại.** |
| 3 | Quầy | Kéo xuống **Nhận xét hôm nay** ở cuối trang Vận hành. | Bàn 09 ghi **2 sao** kèm giờ khách chấm, không phải tải lại trang. |
| 4 | Quầy | Bấm **Ghi chú** ở Bàn 09, gõ lời khách nói và việc quán đã làm, bấm **Gửi ghi chú**. | Ghi chú nằm ngay dưới sao, kèm tên người ghi và giờ. Ghi rồi thì không sửa được. |
| 5 | Chủ quán | Mở `/chu-quan/van-hanh`, kéo xuống **Nhận xét hôm nay**. | Đọc được cả sao của khách và ghi chú của quầy, cùng một chỗ. |

![Khách chấm 2 sao, quầy ghi lại, chủ quán đọc](hinh/ktq-7.webp)

**Đạt khi:** chủ quán biết bàn nào chê, chê gì và quán đã xử lý ra sao mà không phải hỏi ai. Muốn gỡ một dòng ghi nhầm thì
làm tiếp [CHU-6](04-chu-quan.md#chu-6).

<a id="ktq-8"></a>
## KTQ-8. Khách không có điện thoại, quầy gọi hộ

**Bạn đóng vai:** người đứng quầy, khách ở Bàn 11 gọi miệng.

**Chuẩn bị:** Bàn 11 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Ở đầu trang Vận hành, bấm **Gọi hộ khách mới**. | Ngăn mở ra, ghi **Xuống bếp luôn, không cần duyệt lại.** |
| 2 | Quầy | Bấm ô **11**, bấm **Thêm combo Suất giò**, bấm **Thêm Canh bánh cuốn**. | Dưới danh sách món hiện hai khối: Suất giò và Canh bánh cuốn. |
| 3 | Quầy | Khách muốn nhân khác thì đổi ở từng bánh, ví dụ chọn **Chay** ở **Bánh cuốn suất 1**. | **Giá dòng** từ 25.000đ xuống 24.000đ. Chọn lại **Thịt** thì về 25.000đ. |
| 4 | Quầy | Đọc lại cho khách nghe, bấm **Gọi món (2 dòng)**. | **Đã gọi hộ Bàn 11, tổng 25.000đ. Bếp thấy ngay.** |
| 5 | Quầy | Nhìn thẻ **Bàn 11**. | Bàn vào thẳng bước **Ra món**, không có lượt nào chờ duyệt. Từ đây làm như KTQ-1. |

![Mở ngăn gọi hộ, chọn bàn và món](hinh/ktq-8a.webp)

![Đọc lại, gọi món, bàn vào thẳng bước Ra món](hinh/ktq-8b.webp)

**Đạt khi:** khách không dùng điện thoại vẫn có hoá đơn và lượt gọi như mọi bàn khác.

<a id="ktq-9"></a>
## KTQ-9. Mất mạng đúng lúc gửi món

**Bạn đóng vai:** khách ở Bàn 12, mạng chập chờn.

**Chuẩn bị:** Bàn 12 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Mở `/ban/12`, chọn **Suất giò** và một bát canh, chạm nút giỏ. | Giỏ 25.000đ. |
| 2 | Khách | Tắt mạng. Trên điện thoại thì bật chế độ máy bay. Trên máy tính thì bấm phím F12, mở thẻ *Network*, chọn *Offline*. | Trang vẫn đứng yên, giỏ vẫn còn. |
| 3 | Khách | Bấm **Gửi bếp**. | **Chưa xác nhận được kết quả. Bạn có thể bấm Gửi lại.** |
| 4 | Khách | Bật mạng lại. | Giỏ còn nguyên. |
| 5 | Khách | Bấm **Gửi lại**. | **Bàn 12 đã gọi 1 lượt**. |
| 6 | Quầy | Nhìn thẻ **Bàn 12**. | Đúng một lượt 25.000đ, không có lượt thứ hai giống hệt. |

![Mất mạng, bấm Gửi lại, quầy chỉ có một lượt](hinh/ktq-9.webp)

**Đạt khi:** khách không mất món đã chọn, và quán không làm hai lần.

<a id="ktq-10"></a>
## KTQ-10. Khách muốn bỏ món, đổi bàn

Bỏ một món đã duyệt thì quầy làm được từ `VDB-12` (2026-12-30). Đổi bàn, ghép bàn và đóng bàn khi khách bỏ về thì máy **chưa làm
được**; hai bước cuối để bạn thấy đúng chỗ nhân viên sẽ bí.

**Bạn đóng vai:** khách ở Bàn 4 đổi ý sau khi quầy đã duyệt, rồi bỏ về.

**Chuẩn bị:** Bàn 4 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách, quầy | Khách gọi **Suất giò**, 2 **Bánh cuốn** và một bát canh. Quầy bấm **Duyệt** rồi dừng lại. | Thẻ **Bàn 04** ở bước **Ra món**, cả đơn 33.000đ, chưa món nào ra. |
| 2 | Khách | Tìm chỗ bỏ món hoặc đổi bàn. | Không có nút, chỉ có câu **Muốn bỏ món, đổi bàn hay tính tiền, bạn gọi nhân viên.** |
| 3 | Quầy | Ở thẻ Bàn 04, bấm **Việc khác**, **Bỏ hoặc bớt món**. Ở dòng Bánh cuốn bấm **+** hai lần, chọn **Khách đổi ý**, bấm **Bỏ 2 suất**. | **Đã bỏ 2 suất của Bàn 04.** Cả đơn còn 25.000đ, máy khách cũng đổi theo. |
| 4 | Quầy | Mở lại **Việc khác**, tìm chỗ đổi bàn hay ghép bàn. | Không có. Chỉ có **Chọn số đem ra**, **Gọi hộ thêm món**, **Bỏ hoặc bớt món**, **Gói mang về**, **Làm gấp lượt 1**. |
| 5 | Khách, quầy | Khách bỏ về. Quầy bỏ nốt Suất giò và bát canh, rồi tìm cách đưa Bàn 04 về trống. | Thẻ ghi **Đã mở bàn, chưa có món đã duyệt.** và chỉ còn nút **Gọi hộ**. Bàn chưa đóng được. |

Việc nào đang giữ từng chỗ chưa làm được: xem [README.md](README.md#chua-lam-duoc). Hình dưới chụp trước `VDB-12`, lúc quầy chưa bỏ được
món.

![Khách chỉ có một câu, quầy khi ấy chỉ có ba việc](hinh/ktq-10.webp)

**Đạt khi:** món đã bỏ không còn trong tiền của bàn, và hai bước cuối hiện đúng như bảng. Nếu quầy đã có nút đổi bàn hay đóng bàn thì
kịch bản này cũ rồi, cần viết lại.
