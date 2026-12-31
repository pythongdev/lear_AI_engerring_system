# Khách online

Chín kịch bản cho người đặt món trên trang `/dat-mon`: giao tận nơi, đến lấy, đổi ý, bị huỷ, phàn nàn, và những lúc quán
không nhận được đơn. Bạn làm khách ở một cửa sổ, rồi đổi sang cửa sổ quầy để làm phần của quán. Cách mở các cửa sổ, cách
đọc hình và phiếu kiểm nằm ở [README.md](README.md).

Số đơn trong bảng (đơn 1, đơn 2…) là số lúc đi thử. Trên máy bạn số ấy sẽ khác. Hình chụp `/dat-mon` là giao diện trước
2026-12-31 (T-604); chữ trong bảng đã theo giao diện mới.

| Mã | Kịch bản |
|---|---|
| [KOL-1](#kol-1) | Đặt giao tận nơi, nhận hàng, trả tiền |
| [KOL-2](#kol-2) | Đặt trước, tự đến lấy |
| [KOL-3](#kol-3) | Khách đổi ý khi quán chưa duyệt |
| [KOL-4](#kol-4) | Quán phải huỷ khi bếp đã làm |
| [KOL-5](#kol-5) | Nhận hàng xong khách phàn nàn |
| [KOL-6](#kol-6) | Khách quên điền thông tin |
| [KOL-7](#kol-7) | Quán không nhìn thấy đơn |
| [KOL-8](#kol-8) | Đặt trên web rồi tới quán ngồi ăn |
| [KOL-9](#kol-9) | Đặt ngoài giờ bán |

<a id="kol-1"></a>
## KOL-1. Đặt giao tận nơi, nhận hàng, trả tiền

**Bạn đóng vai:** khách ở nhà đặt món, rồi người đứng quầy lo cho đơn tới khi giao xong.

**Chuẩn bị:** cửa sổ quầy đang mở trang Vận hành. Làm kịch bản này trước các kịch bản online khác.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Mở `/dat-mon`. Ở **Đầy đủ trứng chín**, bấm dấu **+**. | Nút giỏ tròn ở góc dưới bên phải ghi số món là **1**. |
| 2 | Khách | Kéo xuống **Bánh cuốn**, bấm **+** một lần. | Nút giỏ ghi **34k**, số món là **2**. |
| 3 | Khách | Chạm nút giỏ, đọc lại món trong ngăn **Xem lại đơn**. | **Tổng tạm tính 34.000đ**, kèm câu nhắc **Chưa chọn canh.** |
| 4 | Khách | Bấm **Không lấy canh, tiếp tục**. Chọn **Giao tận nơi**, điền **Số điện thoại** và **Địa chỉ giao**. **Tên**, **Ghi chú** có thì tốt. | Nút **Đặt đơn** từ mờ thành sáng. |
| 5 | Khách | Bấm **Đặt đơn**. | Máy tự chuyển sang trang **Đơn của bạn**. |
| 6 | Khách | Đọc trang ấy, để nguyên không đóng. | **Đã gửi đơn cho quán**, nhãn **Chờ xác nhận**, câu **Quán đang xem đơn của bạn**. |
| 7 | Quầy | Ở **Việc tiếp theo**, nhóm **1 đơn chờ duyệt**, bấm **Duyệt**. | **Đã duyệt đơn 1.** Trang khách đổi sang **Đang làm**. |
| 8 | Quầy | Nhìn nút **Rời quán** của đơn ấy, khoan làm gì. | Nút bị khoá, dưới ghi **Bếp còn 12 việc chưa xong**. |
| 9 | Quầy | Mở `/quay/san-xuat`, kéo xuống dưới cùng. Với từng nút **Bấm mẻ**: bấm, đánh dấu hết các việc, bấm **Ghi mẻ**. | Hết đơn này thì không còn nút **Bấm mẻ** nào. |
| 10 | Quầy | Về `/chu-quan/van-hanh`, bấm **Rời quán**. | **Đơn 1 đã rời quán, đang giao.** Trang khách ghi **Món đã làm xong, đang giao tới bạn**. |
| 11 | Quầy | Người giao đưa hàng và cầm tiền về: bấm **Giao xong, thu tiền**, **Tất cả tiền mặt**, **Xác nhận đã thu**. | **Đã giao xong đơn 1, hoá đơn 34.000đ.** |
| 12 | Khách | Nhìn lại trang. | Nhãn **Hoàn tất**, câu **Đơn đã giao tới bạn**. |

Bước 9 là bước duy nhất phải ra ngoài các trang `/chu-quan/`: trang Vận hành chưa có chỗ ghi bếp đã làm xong cho đơn web.
Ở trang Vận hành quầy cũng chưa thấy địa chỉ giao và ghi chú của khách; muốn đọc địa chỉ thì mở `/quay`.

![Khách điền thông tin, đặt đơn, trả lời câu hỏi về canh](hinh/kol-1a.webp)

![Trang theo dõi đơn, quầy duyệt, nút Rời quán còn khoá](hinh/kol-1b.webp)

![Trang Sản xuất: bấm mẻ, đánh dấu, ghi mẻ](hinh/kol-1c.webp)

![Rời quán, giao xong thu tiền, khách thấy hoàn tất](hinh/kol-1d.webp)

**Đạt khi:** khách theo dõi được từng chặng mà không phải gọi điện hỏi, và hoá đơn đúng 34.000đ.

<a id="kol-2"></a>
## KOL-2. Đặt trước, tự đến lấy

**Bạn đóng vai:** khách tiện đường, đặt trước rồi ghé lấy.

**Chuẩn bị:** như KOL-1.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Mở `/dat-mon`, chọn 2 **Bánh trứng chín** và một bát canh **Ít rau**. | Nút giỏ ghi **18k**, số món là **2**, không đếm canh. Mở giỏ thì ghi **2 món · 1 bát canh**. |
| 2 | Khách | Chạm nút giỏ, bấm **Tiếp tục**, chọn **Đến lấy**, điền **Số điện thoại**, ở **Giờ cần hàng** chọn khoảng 15 phút nữa. | Nút **Đặt đơn** sáng lên, tổng 18.000đ. |
| 3 | Khách | Bấm **Đặt đơn**. | Trang **Đơn của bạn** ghi **Đến lấy** và **Chờ xác nhận**. |
| 4 | Quầy | Bấm **Duyệt**. | Đơn ghi giờ hẹn. Nút **Trao và thu tiền** còn khoá vì bếp chưa xong. |
| 5 | Quầy | Ghi bếp làm xong ở `/quay/san-xuat`, như bước 9 của KOL-1. | Về Vận hành, đơn ghi **bếp đã xong**. |
| 6 | Quầy | Khách tới, xếp đủ món đưa khách rồi bấm **Đã đưa đủ món**. | **Đã đưa đủ món đơn 2. Giờ thu tiền được.** |
| 7 | Quầy | Bấm **Trao và thu tiền**, **Tất cả tiền mặt**, **Xác nhận đã thu**. | **Đã trao đơn 2, hoá đơn 18.000đ.** |
| 8 | Khách | Nhìn lại trang. | Nhãn **Hoàn tất**, câu **Bạn đã nhận món**. |
| 9 | Khách, quầy | Đặt thêm một đơn, hẹn 9:30 sáng mai. Quầy bấm **Duyệt**, **Đổi giờ hẹn**, chọn **Giờ hẹn mới** 8:30, bấm **Lưu giờ hẹn**. | Duyệt xong, đơn ghi **chưa xuống bếp**. Đổi xong, đơn ghi 08:30, trang khách ghi **Quán sẽ làm đơn theo giờ bạn hẹn.** |

![Khách chờ quán xác nhận, nút trao còn khoá](hinh/kol-2a.webp)

![Đưa đủ món, trao và thu tiền, khách thấy hoàn tất](hinh/kol-2b.webp)

**Đạt khi:** quầy không thể thu tiền trước khi đã đưa đủ món, và đơn hẹn ngày mai không bị làm từ hôm nay.

<a id="kol-3"></a>
## KOL-3. Khách đổi ý khi quán chưa duyệt

**Bạn đóng vai:** khách vừa đặt xong thì muốn bỏ.

**Chuẩn bị:** như KOL-1.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Đặt **Suất giò** và một bát canh, **Giao tận nơi**. | Trang **Đơn của bạn**, tổng 25.000đ, **Chờ xác nhận**. |
| 2 | Khách | Tìm nút huỷ trên trang ấy, rồi gọi hotline của quán để xin huỷ. | Không có nút huỷ. Quán chọn như vậy: việc huỷ do quầy bấm (`master_plan/shop-facts.md` §6.13). |
| 3 | Quầy | Ở nhóm **1 đơn chờ duyệt**, bấm **Từ chối**, rồi **Xác nhận từ chối**. | Máy hỏi lại **Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?**, xong ghi **Đã từ chối đơn 2.** |
| 4 | Khách | Nhìn lại trang. | **Đơn đã huỷ**, kèm câu **Quán sẽ gọi điện cho bạn để trao đổi thêm.** |
| 5 | Quầy | Ở nhóm **1 đơn cần gọi lại**, gọi cho khách rồi bấm **Đã gọi**, chọn **Nói được với khách**. | **Đã ghi cuộc gọi cho đơn 2: nói được với khách.** Đơn rời danh sách. |

![Quầy từ chối, khách thấy đơn đã huỷ, quầy ghi cuộc gọi](hinh/kol-3.webp)

**Đạt khi:** khách biết đơn đã huỷ, và quầy không quên gọi lại cho khách.

<a id="kol-4"></a>
## KOL-4. Quán phải huỷ khi bếp đã làm

**Bạn đóng vai:** khách gọi hotline xin huỷ khi quán đã làm xong món.

**Chuẩn bị:** như KOL-1.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách, quầy | Khách đặt 2 **Đầy đủ trứng chín** và 2 bát canh, **Giao tận nơi**. Quầy bấm **Duyệt**. | Đơn 60.000đ nằm ở nhóm **1 đơn đang làm**. |
| 2 | Quầy | Ghi bếp làm xong ở `/quay/san-xuat`, như bước 9 của KOL-1. | Đơn ghi **bếp đã xong**. |
| 3 | Quầy | Bấm **Huỷ đơn**, đọc kỹ câu cảnh báo, bấm **Huỷ đơn này**. | Máy kể đủ món đã làm và nói **Huỷ thì phần ấy không thu được tiền.** |
| 4 | Quầy | Ở nhóm **1 đơn cần gọi lại**, bấm số điện thoại để gọi, xong bấm **Đã gọi** và chọn kết quả. | Đơn rời danh sách, kể cả khi chọn **Không nghe máy**. |
| 5 | Khách | Nhìn lại trang. | **Đơn đã huỷ**. |
| 6 | Khách, quầy | Làm lại một lần, huỷ ngay sau khi duyệt. | Câu cảnh báo đổi thành **Bếp chưa làm món nào của đơn này.** |

![Máy kể món đã làm, đơn sang Cần gọi lại, khách thấy đã huỷ](hinh/kol-4.webp)

**Đạt khi:** trước khi bấm huỷ, quầy biết rõ quán mất bao nhiêu món.

<a id="kol-5"></a>
## KOL-5. Nhận hàng xong khách phàn nàn

Đây là chỗ máy **chưa làm được**. Kịch bản này để bạn thấy khách online không có chỗ nói.

**Bạn đóng vai:** khách nhận hàng, mở ra thấy thiếu nước chấm.

**Chuẩn bị:** một đơn đã **Hoàn tất**, dùng luôn đơn của KOL-1.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Mở lại trang **Đơn của bạn**. | Đơn ghi **Hoàn tất**. |
| 2 | Khách | Kéo hết trang, tìm chỗ chấm sao, báo món hỏng hay số điện thoại quán. | Không có chỗ nào. Khách ngồi bàn thì có **Chấm bữa ăn**, khách online thì không. |
| 3 | Khách | Bấm **Chat** ở thanh dưới cùng. | Chỉ là **Trợ lý bánh cuốn**, tự nói là chỉ trả lời về món và giá. Lời khách gõ ở đây không tới quán. |
| 4 | Quầy | Mở trang Vận hành, kéo xuống **Nhận xét hôm nay**. | Chỉ có khách ngồi bàn. Lời phàn nàn của khách online không có chỗ ghi. |

Hôm nay khách online chỉ còn cách gọi hotline, và số ấy không nằm trên trang đơn. Việc đang giữ chỗ này:
[T-600](../../../work/backlog.md#t-600).

![Trang đơn đã xong không có chỗ phàn nàn, Chat chỉ là trợ lý](hinh/kol-5.webp)

**Đạt khi:** màn hiện đúng như bảng.

<a id="kol-6"></a>
## KOL-6. Khách quên điền thông tin

**Bạn đóng vai:** khách vội, bấm đặt khi chưa điền đủ.

**Chuẩn bị:** mở `/dat-mon` ở cửa sổ khách.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Chọn 3 **Bánh cuốn**, chạm nút giỏ, rồi **Không lấy canh, tiếp tục**. | Tổng tạm tính 12.000đ. |
| 2 | Khách | Chọn **Giao tận nơi**, để trống số điện thoại và địa chỉ. | Nút **Đặt đơn** mờ, ngay dưới ghi **Còn thiếu: số điện thoại, địa chỉ giao.** Gõ số *12* thì ghi **số điện thoại đủ số để quán gọi lại**. |
| 3 | Khách | Điền đủ số điện thoại và địa chỉ. | Nút **Đặt đơn** sáng lên. |
| 4 | Khách | Đổi sang **Đến lấy**, để trống **Giờ cần hàng**. | Nút lại mờ, ghi **Còn thiếu: giờ cần hàng.** Chọn giờ thì sáng. |

![Thiếu thông tin thì nút mờ, đủ thì nút sáng](hinh/kol-6.webp)

**Đạt khi:** không đơn nào tới quán mà thiếu số điện thoại, thiếu địa chỉ giao, hay thiếu giờ đến lấy.

<a id="kol-7"></a>
## KOL-7. Quán không nhìn thấy đơn

**Bạn đóng vai:** khách đặt món lúc máy ở quầy đã tắt.

**Chuẩn bị:** đóng hết trang Vận hành đang mở, ở cả cửa sổ quầy lẫn cửa sổ chủ quán.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Quầy | Đóng trang Vận hành, đợi vài giây. | Mở lại `/ban/9` thì đầu trang ghi **Tạm chưa nhận món · 6:00–11:00**. |
| 2 | Khách | Ở `/ban/9`, chọn **Suất giò** và một bát canh, gửi. | **Quán tạm chưa nhận đơn qua web. Bạn vui lòng gọi hotline 0382688666 để đặt.** |
| 3 | Khách | Đặt thử ở `/dat-mon`. | Cùng câu ấy. Đơn không được gửi, giỏ còn nguyên. |
| 4 | Quầy | Mở lại `/chu-quan/van-hanh`, bấm **Mở lại nhận đơn**. | Đầu trang báo **Quán đang không thấy đơn từ** kèm giờ. Bấm xong ghi **Đã mở lại nhận đơn.** |
| 5 | Khách | Gửi lại. | Lần này gửi được: **Bàn 9 đã gọi 1 lượt**. |

![Khách bị báo gọi hotline, quầy mở lại, khách gửi được](hinh/kol-7.webp)

**Đạt khi:** không khách nào tưởng đã đặt được món trong khi quán không hề hay biết.

<a id="kol-8"></a>
## KOL-8. Đặt trên web rồi tới quán ngồi ăn

Đây là chỗ máy **chưa làm được**: chưa có nút chuyển đơn web vào bàn. Kịch bản này tập đường vòng đang dùng được.

**Bạn đóng vai:** khách đặt đến lấy, tới nơi thấy còn chỗ nên ngồi lại Bàn 14.

**Chuẩn bị:** Bàn 14 trống.

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách, quầy | Khách đặt 2 **Bánh trứng chín** và một bát canh, **Đến lấy**, 15 phút nữa. Quầy bấm **Duyệt**. | Đơn 18.000đ ở nhóm **1 đơn đang làm**. |
| 2 | Quầy | Tìm nút đưa đơn này vào bàn. | Không có. Đơn chỉ có **Gấp**, **Huỷ đơn** và nút trao tiền đang khoá. |
| 3 | Quầy | Bấm **Huỷ đơn**, rồi **Huỷ đơn này**. | **Bếp chưa làm món nào của đơn này.** Huỷ xong, đơn sang nhóm cần gọi lại. |
| 4 | Quầy | Bấm **Gọi hộ khách mới**, chọn ô **14**, **Thêm Bánh trứng chín** với **Số lượng** 2, **Thêm Canh bánh cuốn**, bấm **Gọi món**. | **Đã gọi hộ Bàn 14, tổng 18.000đ. Bếp thấy ngay.** |
| 5 | Quầy | Ở nhóm **1 đơn cần gọi lại**, bấm **Đã gọi** cho đơn cũ, vì khách đang ngồi ngay đây. | Đơn cũ rời danh sách, không ai gọi nhầm nữa. |

![Đơn web không có nút vào bàn, huỷ đơn, gọi hộ vào Bàn 14](hinh/kol-8.webp)

**Đạt khi:** khách trả tiền đúng một lần ở Bàn 14, đơn web cũ không còn treo. Bếp đã làm rồi thì đường vòng này mất món, nên
thử lúc bếp chưa làm.

<a id="kol-9"></a>
## KOL-9. Đặt ngoài giờ bán

**Bạn đóng vai:** khách mở điện thoại đặt món lúc quán đã đóng.

**Chuẩn bị:** chạy ngoài khung 6 giờ tới 11 giờ, và phải bật luật giờ bán, vì `make dev` thường bỏ luật ấy để thử được cả
ngày. Bấm Ctrl+C ở cửa sổ đang chạy `make dev`, rồi chạy:

```bash
make dev BANHCUON_DEV_BO_GIO_BAN=0
```

| Bước | Ai | Bấm gì | Phải thấy gì |
|---|---|---|---|
| 1 | Khách | Mở `/ban/5`. | Đầu trang ghi **Ngoài giờ bán · 6:00–11:00**. |
| 2 | Khách | Mở `/dat-mon`. | Đầu trang ghi **Ngoài giờ bán. Quán chưa nhận đơn lúc này, bạn vẫn xem được menu.** kèm giờ bán. |
| 3 | Khách | Chọn món, điền đủ, bấm **Đặt đơn**. | **Đơn chưa được gửi. Quán mở cửa 6h–11h sáng**. Giỏ còn nguyên. |

Thử xong thì dừng lại, chạy `make dev` như cũ.

![Trang bàn báo ngoài giờ, trang web từ chối khi bấm đặt](hinh/kol-9.webp)

**Đạt khi:** ngoài giờ bán không đơn nào vào được, dù khách đặt ở bàn hay trên web.
