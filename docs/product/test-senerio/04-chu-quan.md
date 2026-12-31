# Chủ quán

Mười ba kịch bản cho chủ quán: xem một ngày, thu tiền có giảm giá, đọc lời chê, ghi khoản chi, xử lý bàn bỏ quên, và sửa
menu. Tất cả làm trong các trang dưới `/chu-quan/`. Cách mở các cửa sổ, cách đọc hình và phiếu kiểm nằm ở
[README.md](README.md).

Các kịch bản sửa menu (CHU-2, CHU-3, CHU-11, CHU-12, CHU-13) đều có bước trả lại như cũ. Làm đủ bước ấy, không thì số tiền
trong các kịch bản khác sẽ lệch.

| Mã | Kịch bản |
|---|---|
| [CHU-1](#chu-1) | Mở máy đầu ngày, xem hôm nay phải làm gì |
| [CHU-2](#chu-2) | Hết giò, ngừng bán rồi bán lại |
| [CHU-3](#chu-3) | Đổi giá một món lúc đang có khách |
| [CHU-4](#chu-4) | Chủ quán bán giúp mà không nhận ca |
| [CHU-5](#chu-5) | Giảm giá cho khách quen |
| [CHU-6](#chu-6) | Ẩn một ghi chú ghi nhầm |
| [CHU-7](#chu-7) | Ghi một khoản chi, xem lời lãi đổi theo |
| [CHU-8](#chu-8) | Chấm công, giao việc, thêm bài học |
| [CHU-9](#chu-9) | Cuối ngày đối chiếu tiền bán |
| [CHU-10](#chu-10) | Bàn bỏ quên từ hôm trước |
| [CHU-11](#chu-11) | Thêm một món mới |
| [CHU-12](#chu-12) | Đổi tiền cộng thêm của nhân |
| [CHU-13](#chu-13) | Lập, ẩn và sửa combo |

<a id="chu-1"></a>
## CHU-1. Mở máy đầu ngày, xem hôm nay phải làm gì

**Bạn đóng vai:** chủ quán, sáng sớm, chưa bán đơn nào.

**Chuẩn bị:** cửa sổ chủ quán. Số trong hình là dữ liệu thử lúc chụp, trên máy bạn sẽ khác.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Mở `/chu-quan/hom-nay`. | Năm ô: **Mua ngay**, **Người**, **Bán**, **Lãi**, **Cuối buổi**. |
| 2 | Chủ quán | Ở khối **Nguyên liệu**, bấm **Hiện**. | Danh sách thứ phải mua, mỗi thứ ghi còn bao nhiêu. |
| 3 | Chủ quán | Mở khối **Người và việc**. | Ai có mặt, ai **Chưa tick**, còn việc nào đã giao. |
| 4 | Chủ quán | Mở khối **Cuối buổi, ngày mai**, rồi mở phần **Đóng ngày**. | Các bước đóng ngày, bước xong ghi **Đã xong**, bước chưa có nút **Làm** hoặc **Mở**. |

Việc **Đếm két và đối soát ngày** ghi là ở trang Tổng kết, nhưng trang ấy hôm nay chưa có nút đếm két.

![Đầu trang Hôm nay, nguyên liệu, cuối buổi](hinh/chu-1.webp)

**Đạt khi:** đọc một màn là biết hôm nay mua gì, thiếu ai, còn việc gì.

<a id="chu-2"></a>
## CHU-2. Hết giò, ngừng bán rồi bán lại

**Bạn đóng vai:** chủ quán, giữa buổi thì hết giò.

**Chuẩn bị:** cửa sổ khách mở `/ban/5`, nhớ số món ở dòng **Thực đơn**.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Xem thực đơn ở `/ban/5`. | Có **Giò bán rời** và các suất có giò. |
| 2 | Chủ quán | Mở `/chu-quan/san-pham`, chạm **Giò bán rời**, bấm **Ngừng bán món này**. | Máy chưa ngừng ngay mà hỏi lại. |
| 3 | Chủ quán | Đọc danh sách, điền **Lý do ngừng bán**, bấm **Ngừng bán**. | **4 combo nghỉ theo, khách không thấy nữa:** ba suất Đầy đủ và Suất giò. Xong ghi **Đã ngừng bán Giò bán rời.** |
| 4 | Khách | Tải lại trang. Khách nào đã bỏ giò vào giỏ từ trước bước 3 thì bấm gửi. | Số món giảm đúng 5: giò và bốn combo có giò. Khách bấm gửi thì máy gọi đúng tên: **Giò bán rời đã hết bán. Bạn bỏ món này khỏi giỏ rồi gửi lại.** |
| 5 | Chủ quán | Bấm ô **Ngừng bán**, chạm Giò bán rời, **Bán lại món này**, điền **Lý do bán lại**, bấm **Bán lại**. | **Đã bán lại Giò bán rời.** Khách tải lại thì đủ món như cũ. |

![Ngừng bán, máy kể combo nghỉ theo, khách hết thấy](hinh/chu-2.webp)

**Đạt khi:** không khách nào gọi được món đã hết, kể cả khi món ấy nằm trong combo.

<a id="chu-3"></a>
## CHU-3. Đổi giá một món lúc đang có khách

**Bạn đóng vai:** chủ quán tăng giá Bánh trứng chín thêm 1.000đ trong khi Bàn 6 đang ăn.

**Chuẩn bị:** Bàn 6 và Bàn 7 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách, quầy | Bàn 6 gọi 2 **Bánh trứng chín** và một bát canh, quầy duyệt. | Cả đơn 18.000đ. |
| 2 | Chủ quán | Mở `/chu-quan/menu-gia`, chạm dòng **Bánh trứng chín**. | Dòng ấy có ba giá: 8.000, 9.000, 10.000. |
| 3 | Chủ quán | Đổi giá gốc từ 8000 thành 9000, điền **Lý do**, bấm **Lưu giá mới**. | **Đã đổi giá gốc Trứng chín.** Ba giá thành 9.000, 10.000, 11.000. |
| 4 | Khách | Mở `/ban/7`. | Bánh trứng chín ghi **từ 9.000đ**. |
| 5 | Khách, quầy | Bàn 7 gọi y như Bàn 6, quầy duyệt. | Bàn 7 là 20.000đ, Bàn 6 vẫn 18.000đ. |
| 6 | Chủ quán | Đổi giá gốc về 8000. | Ba giá trở về như cũ. |

Thử gõ nhầm 90000 ở bước 3: máy phải hỏi lại **Giá mới lệch từ gấp đôi trở lên**, chưa lưu ngay. Combo không đổi giá theo, và
máy nói rõ điều đó trong cùng ngăn.

![Đổi giá gốc, khách mới thấy giá mới, bàn cũ giữ giá cũ](hinh/chu-3.webp)

**Đạt khi:** khách đã gọi thì trả giá lúc gọi, khách gọi sau trả giá mới.

<a id="chu-4"></a>
## CHU-4. Chủ quán bán giúp mà không nhận ca

**Bạn đóng vai:** chủ quán mở trang Vận hành để đỡ quầy một tay.

**Chuẩn bị:** Bàn 13 trống. Cửa sổ quầy vẫn đang đứng ca.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Đăng nhập, không đánh dấu **Đăng nhập tại quầy**, mở `/chu-quan/van-hanh`. | Thấy đủ các bàn. |
| 2 | Khách, chủ quán | Bàn 13 gọi **Giò bán rời** và một bát canh. Chủ quán bấm **Duyệt**. | Duyệt được. |
| 3 | Chủ quán | Làm tiếp tới **Xác nhận đã thu**, rồi **Đã dọn**. | Làm được hết. |
| 4 | Khách, chủ quán | Khách đặt một đơn web. Chủ quán duyệt, rồi bấm **Huỷ đơn**, **Huỷ đơn này**. | Máy từ chối: **Bạn chưa đứng quầy. Hãy nhận ca quầy rồi làm lại.** |
| 5 | Chủ quán | Bấm **Gọi hộ khách mới**. | Cũng không cho: **Bạn chưa đứng quầy nên chưa gọi hộ được.** |

![Duyệt được, huỷ đơn và gọi hộ thì không](hinh/chu-4.webp)

**Đạt khi:** chủ quán đỡ được việc bàn, còn huỷ đơn và gọi hộ vẫn phải là người đang đứng quầy.

<a id="chu-5"></a>
## CHU-5. Giảm giá cho khách quen

**Bạn đóng vai:** chủ quán giảm 5.000đ cho khách ở Bàn 12.

**Chuẩn bị:** Bàn 12 gọi 2 **Suất trứng tái** và 2 bát canh, quầy phục vụ xong.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Bấm **Tính tiền**, **Thu tiền**, tìm ô giảm giá, rồi bấm **Huỷ**. | Phải thu 50.000đ. Màn của quầy không có ô giảm giá. |
| 2 | Chủ quán | Mở `/chu-quan/van-hanh`, ở Bàn 12 bấm **Thu tiền**. | Có thêm ô **Giảm cả đơn (đồng) — chỉ chủ quán**. |
| 3 | Chủ quán | Giảm 5000, điền **Tên khách được giảm**, **Tiền mặt (đồng)** gõ 45000, bấm **Xác nhận đã thu**. | **Đã thu 45.000đ tiền mặt, giảm 5.000đ. Đã đóng Bàn 12, bàn đang chờ dọn.** |
| 4 | Chủ quán | Mở `/chu-quan/tong-ket`. | Tiền bán tăng 45.000đ, không phải 50.000đ. |

![Chủ quán bấm Thu tiền, ghi số giảm và tên khách](hinh/chu-5.webp)

**Đạt khi:** chỉ chủ quán giảm được giá, lần giảm nào cũng có tên khách, và sổ ghi đúng số tiền thật thu.

<a id="chu-6"></a>
## CHU-6. Ẩn một ghi chú ghi nhầm

**Bạn đóng vai:** chủ quán thấy quầy ghi nhầm bàn.

**Chuẩn bị:** làm xong [KTQ-7](01-khach-tai-quan.md#ktq-7), để Bàn 9 có sao và ghi chú.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Mở `/chu-quan/van-hanh`, kéo xuống **Nhận xét hôm nay**. | Bàn 09 có 2 sao và một ghi chú, mỗi dòng một nút **Ẩn**. |
| 2 | Chủ quán | Bấm **Ẩn** ở dòng ghi chú. | Máy nói trước: **Dòng ẩn vẫn được giữ kèm lý do, chỉ chủ quán thấy; không bỏ ẩn được.** |
| 3 | Chủ quán | Điền **Lý do ẩn**, bấm **Xác nhận ẩn**. | Chưa điền lý do thì nút mờ. Xong ghi **Đã ẩn ghi chú của Bàn 09.** |
| 4 | Chủ quán | Đọc lại mục ấy. | Dòng vẫn còn, ghi **đã ẩn** kèm lý do. |
| 5 | Quầy, khách | Tải lại trang của mình. | Quầy không còn thấy ghi chú. Khách vẫn thấy sao mình đã chấm. |

![Bấm Ẩn, ghi lý do, dòng ẩn còn dấu vết](hinh/chu-6.webp)

**Đạt khi:** không dòng nào biến mất mà không có lý do.

<a id="chu-7"></a>
## CHU-7. Ghi một khoản chi, xem lời lãi đổi theo

**Bạn đóng vai:** chủ quán vừa trả tiền điện 50.000đ.

**Chuẩn bị:** cửa sổ chủ quán.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Mở `/chu-quan/tong-ket`, ghi lại số ở khối **Lời lãi**. | Khối ghi quán đang lỗ hay lãi bao nhiêu. |
| 2 | Chủ quán | Mở `/chu-quan/khoan-chi`, bấm **Ghi khoản chi**. | Ngăn nhập mở ra. |
| 3 | Chủ quán | **Loại chi** chọn **Điện**, **Số tiền (đồng)** gõ 50000, **Ngày chi** chọn hôm nay. | Bỏ trống ngày thì máy không cho lưu. |
| 4 | Chủ quán | Bấm **Lưu khoản chi**. | **Đã ghi khoản chi.** |
| 5 | Chủ quán | Mở lại Tổng kết. | Dòng Điện tăng 50.000đ, lời lãi giảm đúng 50.000đ so với bước 1. |

![Ngăn ghi khoản chi và khối Lời lãi sau khi ghi](hinh/chu-7.webp)

**Đạt khi:** số lời lãi đổi đúng bằng khoản vừa ghi, và máy nói rõ số nào còn thiếu.

<a id="chu-8"></a>
## CHU-8. Chấm công, giao việc, thêm bài học

**Bạn đóng vai:** chủ quán lo chuyện người làm.

**Chuẩn bị:** cửa sổ chủ quán.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Mở `/chu-quan/nhan-vien`. | Danh sách người làm, ai chưa chấm công ghi **Chưa tick**. |
| 2 | Chủ quán | Bấm tick ở một người, bấm **Bây giờ** để điền giờ đến, bấm **Lưu**. | **Đã tick có đi làm.** Số người đi làm tăng một. |
| 3 | Chủ quán | Mở `/chu-quan/giao-viec`, bấm **Thêm**. Điền **Nội dung**, **Người nhận**, **Hạn hoàn thành**, bấm **Giao việc**. | **Đã giao việc.** |
| 4 | Chủ quán | Đọc danh sách công việc. | Việc vừa giao nằm trong danh sách, có tên người nhận và hạn. |
| 5 | Chủ quán | Mở `/chu-quan/dao-tao`, bấm **Thêm bài**. | Ngăn hỏi **Tên bài**, **Ai phải học**, các bước, và **Thế nào là làm được**. |

Ngăn giao việc trên máy bạn có thêm ô **Bài học kèm theo**, để trống được. Ô ấy vào máy sau lúc chụp nên trong hình chưa có.

![Tick công, giao việc, thêm bài học](hinh/chu-8.webp)

**Đạt khi:** ba việc đều ghi được, và mỗi việc đã giao có đúng một người nhận cùng một hạn.

<a id="chu-9"></a>
## CHU-9. Cuối ngày đối chiếu tiền bán

**Bạn đóng vai:** chủ quán cuối buổi, so sổ giấy với máy.

**Chuẩn bị:** mỗi lần thu tiền trong các kịch bản trước, ghi ra giấy số tiền và bàn hay đơn nào.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Mở `/chu-quan/tong-ket`, đọc ba ô đầu trang. | **Bán** kèm số đơn, **Lãi**, **Người**. |
| 2 | Chủ quán | Đọc khối **Tiền bán và món**, cộng sổ giấy rồi so. | **Tại bàn** bằng tổng các bàn đã thu, **Mang đi** bằng tổng đơn giao và đến lấy. Phần cho nợ vẫn tính là đã bán. |

![Ba số đầu trang và tiền bán chia tại bàn, mang đi](hinh/chu-9.webp)

**Đạt khi:** số trên máy khớp sổ giấy từng đồng. Lệch thì ghi lại cả hai số cùng danh sách trên giấy.

<a id="chu-10"></a>
## CHU-10. Bàn bỏ quên từ hôm trước

**Bạn đóng vai:** chủ quán sáng hôm sau thấy Bàn 13 vẫn đang mở.

**Chuẩn bị:** tối hôm trước cho Bàn 13 gọi **Suất giò** và một bát canh, phục vụ xong, rồi để yên không thu. Kịch bản này
phải chờ qua một đêm. Muốn thử ngay thì để máy tự bấm: `test-command/CHU-10/chay.sh --den 2`, nó giả luôn một đêm. Tự bấm tay thì xem `ban-bo-quen.sh` ở [test-command](test-command/README.md).

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Tối trước để Bàn 13 lại như trên. | Bàn ở bước **Thu tiền**. |
| 2 | Chủ quán | Sáng sau mở `/chu-quan/van-hanh`, nhìn thẻ Bàn 13. | Thẻ ghi mở từ ngày nào và **chưa đóng**. Nút chính là **Xử lý phiên cũ**. |
| 3 | Chủ quán | Bấm **Xử lý phiên cũ**, đọc các lựa chọn. | **Khách đã trả, quên bấm**, **Khách chưa trả**, **Khách vẫn đang ngồi**, **Để sau**. |
| 4 | Chủ quán | Chọn **Khách đã trả, quên bấm**, chọn **Tiền mặt**, bấm **Ghi đã trả 25.000đ**. | Bàn đóng. Tiền vào sổ hôm nay, kèm ghi chú trả từ ngày hôm trước. |

Lúc đi thử, qua đêm được làm giả bằng cách lùi ngày trong dữ liệu, chưa chờ một đêm thật.

![Thẻ bàn mở từ hôm trước và các cách xử lý](hinh/chu-10.webp)

**Đạt khi:** bàn cũ không chặn khách mới, và sổ nói được vì sao hôm nay có thêm khoản tiền ấy.

<a id="chu-11"></a>
## CHU-11. Thêm một món mới

**Bạn đóng vai:** chủ quán thêm một món rồi xem khách gọi và bếp làm có thấy không.

**Chuẩn bị:** Bàn 8 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Mở `/chu-quan/san-pham`, bấm **Thêm món**. **Tên món** gõ *Món thử*, **Danh mục** chọn **Món lẻ**, bấm **Tiếp**. | Sang phần **Bếp làm**. |
| 2 | Chủ quán | Bấm **Thứ mới**, gõ tên, giá gốc 5000, đánh dấu trạm **Gấp bánh**, bấm **Tiếp**. | Sang phần **Soát lại**. Bỏ trống trạm thì máy không cho qua. |
| 3 | Chủ quán | Đọc lại, bấm **Lưu món**. Xem giá khách sẽ trả, bấm **Bắt đầu bán**, rồi **Xong**. | Lưu xong khách chưa thấy, món nằm ở ô **Chưa bán**, giá 5.000đ. Bấm bán thì ghi **Khách đã thấy Món thử trên menu.** |
| 4 | Chủ quán | Bấm **Xếp thứ tự**, bấm mũi tên lên cho tới khi Món thử đứng đầu, bấm **Lưu thứ tự**. | **Đã lưu thứ tự menu. Khách thấy đúng thứ tự này.** |
| 5 | Khách | Mở `/ban/8`, gọi 2 **Món thử** và một bát canh, gửi. | Món thử đứng đầu các món lẻ. Tổng 10.000đ. |
| 6 | Quầy | Duyệt, bấm **Bắt đầu phục vụ**. | Trong ngăn có dòng **Món thử**, trạm **Gấp bánh**. |
| 7 | Quầy, chủ quán | Phục vụ và thu Bàn 8 xong. Chủ quán vào Sản phẩm, ô **Đang bán**, chạm Món thử, bấm **Ngừng bán món này**. | Khách hết thấy. Món đã thêm thì không xoá được, chỉ ngừng bán. |

Hai hình dưới chụp trước `SMN-14`, khi món mới lên menu khách ngay lúc lưu, nên chưa có nút **Bắt đầu bán**.

![Khai món, khai thứ bếp làm, xếp thứ tự](hinh/chu-11a.webp)

![Khách gọi món mới, bếp thấy việc](hinh/chu-11b.webp)

**Đạt khi:** món mới đi hết đường từ menu, tới bếp, tới hoá đơn mà không phải nhờ ai sửa máy.

<a id="chu-12"></a>
## CHU-12. Đổi tiền cộng thêm của nhân

**Bạn đóng vai:** chủ quán tăng tiền *Nhiều nhân* từ 1.000đ lên 1.500đ.

**Chuẩn bị:** cửa sổ chủ quán và cửa sổ khách.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Mở `/chu-quan/topping`, chạm **Nhiều nhân**. | Đang cộng 1.000đ. |
| 2 | Chủ quán | Gõ 1500, điền **Lý do**, bấm **Lưu mức**. | **Đã đổi mức cộng của Nhiều nhân.** Bốn món lẻ đổi ngay, các combo ghi **giữ mức +1.000đ**. |
| 3 | Khách | Mở `/ban/9`, ở **Bánh cuốn** bấm **Chi tiết**, chọn **Thịt**, **Nhiều**, **Thêm vào giỏ**. | Giỏ 5.500đ: 3.000 bánh, 1.000 thịt, 1.500 nhiều nhân. |
| 4 | Chủ quán | Đổi về 1000. | Mức trở lại như cũ. |

Cùng một thứ nhưng chủ quán đọc là *Thường*, *Nhiều nhân*, còn khách đọc là *Vừa*, *Nhiều*.

![Trang Topping, đổi mức cộng, giỏ của khách](hinh/chu-12.webp)

**Đạt khi:** món lẻ đổi giá ngay, combo thì không đổi theo và máy nói rõ điều đó.

<a id="chu-13"></a>
## CHU-13. Lập, ẩn và sửa combo

**Bạn đóng vai:** chủ quán lập combo mới, thấy không ổn thì ẩn, rồi tăng giá một combo cũ.

**Chuẩn bị:** cửa sổ chủ quán và cửa sổ khách. Bước 7 phải chạy ngoài khung 6 giờ tới 11 giờ.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Chủ quán | Mở `/chu-quan/combo`, bấm **Lập combo**. **Tên combo** gõ *Suất thử nghiệm*, chọn 2 Bánh cuốn và 1 Bánh trứng tái, bấm **Tiếp**. | Sang phần **Giá**. |
| 2 | Chủ quán | Gõ giá 13000, bấm **Tiếp**. | Máy cho biết mua rời từng món là 14.000đ để so. |
| 3 | Chủ quán | Xem phần **Phụ thu** đã điền sẵn, bấm **Lưu combo**. | **Đã lập combo Suất thử nghiệm, kèm phụ thu. Khách chưa thấy.** Combo nằm ở ô **Chưa bán**. |
| 4 | Chủ quán, khách | Chủ quán chạm combo ấy, bấm **Bắt đầu bán**. Khách mở `/dat-mon`. | **Khách đã thấy Suất thử nghiệm trên menu.** Khách thấy 13.000đ. |
| 5 | Chủ quán | Chạm combo ấy, bấm **Sửa combo**. | **Đang giờ bán. Tên, giá, món và phụ thu sửa được sau 11:00. Ảnh thì sửa lúc nào cũng được.** Nút lưu bị khoá. |
| 6 | Chủ quán | Đóng ngăn sửa, bấm **Ẩn combo**, điền lý do. | **Đã ẩn combo Suất thử nghiệm.** Khách tải lại thì hết thấy. Combo sang ô **Đã ẩn**, ở đó có nút **Hiện lại combo**. |
| 7 | Chủ quán | Chạy `make dev BANHCUON_DEV_BO_GIO_BAN=0` ngoài giờ bán. Sửa Suất giò từ 21000 thành 22000, điền lý do, bấm **Lưu tên, giá và món**. | **Đã lưu**. Khách thấy 22.000đ. Xong sửa về 21000. |

Với `make dev` thường, câu ở bước 5 hiện suốt cả ngày, kể cả sau 11 giờ, vì bản chạy thử coi lúc nào cũng là giờ bán.

![Ba phần của ngăn Lập combo và menu khách](hinh/chu-13a.webp)

![Đang giờ bán thì không sửa được, ẩn combo](hinh/chu-13b.webp)

![Ngoài giờ bán thì sửa được giá combo](hinh/chu-13c.webp)

**Đạt khi:** combo mới chỉ bán khi chủ quán bấm **Bắt đầu bán**, và giá combo không đổi được giữa giờ bán.
