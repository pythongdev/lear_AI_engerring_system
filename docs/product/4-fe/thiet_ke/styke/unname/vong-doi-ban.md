# Vòng đời một bàn: khách và quán đi chung một đường

> **Bản nháp. Đề xuất của Claude, 2026-12-28 (T-581), chưa phải luật và không phải hợp đồng.** Luật quán ở
> `master_plan/shop-facts.md` §5 và §6; tên trạng thái ở `docs/product/0-ba/ban-hang/05-vong-doi.md`. File này nói khác hai file ấy
> ở đâu thì hai file ấy đúng. Giờ, tiền và số bánh trong ví dụ chỉ để minh hoạ.

Nên xem hai bản bấm thử trước, rồi đọc phần dưới khi cần lý do:

- [vong-doi-ban.html](vong-doi-ban.html) đặt điện thoại khách cạnh điện thoại quán và chạy mười hai tình huống. Cuối trang có các câu
  cần bạn chọn và nút chép câu trả lời.
- [van-hanh-tung-ban-ui-ux-pro-max-v4.html](van-hanh-tung-ban-ui-ux-pro-max-v4.html) là mục *Từng bàn* vẽ lại, có đúng Bàn 03 trong
  ảnh bạn gửi.

Câu có dấu § là luật quán **đã chốt**, số mục là của `shop-facts.md`. Câu ghi **Đề xuất** là ý của Claude. Chỗ ghi **Cần bạn chọn** thì
chưa ai quyết, gom ở [mục 8](#cau-hoi).

## 1. Trả lời ngắn

**Một bàn đi qua năm bước: Gọi món, Duyệt đơn, Ra món, Thu tiền, Dọn bàn.** Khách gọi thêm là quay lại bước đầu, vẫn bàn ấy và vẫn một
hoá đơn (§6.1). Trang của quán xếp các bàn đúng theo thứ tự năm bước ấy. Đơn đặt trên web không có bàn nên đi đường ngắn hơn: Gửi, Duyệt,
Làm, Trao và thu tiền.

**Khách cũ gọi thêm** thì máy ghi thành lượt 2, lượt 3 trong hoá đơn đang mở. Thẻ bàn cần cho thấy lượt nào là gọi thêm và lượt ấy còn
thiếu mấy cái. Hôm nay duyệt xong thì mọi lượt gộp thành một cục, nên không nhìn ra.

**Khách mới ngồi bàn trống** không phải đợi bàn bên ăn xong. Họ chỉ đợi những món đã gửi trước mình và đơn quầy đánh dấu gấp. Điện thoại
của họ ghi *Còn 1 lượt trước bạn*.

**Khách mới ngồi vào bàn mà khách trước chưa tính tiền** là ca nguy hiểm nhất, vì hôm nay món của họ rơi thẳng vào hoá đơn của khách
trước. **Đề xuất:** máy hỏi một câu, *đi cùng hay vừa tới*. Ai vừa tới thì món đứng riêng cho tới khi quầy thu tiền khách trước và bàn được dọn.

**Khách đứng chờ vì hết bàn** thì máy không ghi danh sách, vì quán đã chốt người đứng quầy tự điều phối (§6.25). **Đề xuất:** máy chỉ ra
bàn nào sắp trống nhất. Nếu nay bạn muốn máy giữ cả danh sách khách chờ bàn thì nói lại, vì việc đó đổi luật đang có.

**Bưng cho ai trước** do người đứng quầy quyết, máy không tự xếp (§6.24). Việc của máy là bày một hàng chung cho các bàn và đơn web. Hôm nay
chưa có hàng ấy.

**Quán nên dùng một trang cho cả vòng đời, là trang Vận hành (đề xuất).** Mỗi thẻ bàn có một nút chính cho việc kế tiếp, các việc ít gặp nằm
trong *Việc khác*. Hôm nay chưa bỏ được trang Quầy: đơn hẹn giờ chỉ tự xuống bếp khi có một máy đang mở trang ấy.

## 2. Chữ "đơn" đang chỉ bốn thứ

Phần lớn chỗ rối là do một chữ *đơn* dùng cho bốn thứ khác nhau. Tách ra thành bốn vòng, vòng sau nằm trong vòng trước:

| Vòng | Là gì | Bắt đầu khi | Xong khi |
|---|---|---|---|
| Cái bàn | một trong 15 bàn | có lượt gọi đầu tiên | đã thu tiền **và** đã dọn |
| Phiên | một nhóm khách, một bữa, một hoá đơn | có lượt gọi đầu tiên | quầy thu tiền hoặc ghi nợ |
| Lượt gọi | một lần bấm *Gửi*, hoặc một lần quầy gọi hộ | khách gửi hoặc quầy gọi hộ | mọi món của lượt đã ra bàn, hoặc lượt bị bỏ |
| Cái bánh | từng phần bếp phải làm: bánh, trứng, giò, canh, nước chấm | lượt được duyệt | đã ra bàn |

Đơn đặt trên web chỉ có hai vòng sau, vì nó không gắn bàn nào và tự nó là một hoá đơn (§5.2).

Ba điều hay nhầm, cả ba đã chốt:

- *Chờ thanh toán* không khoá bàn. Khách gọi thêm thì bàn quay lại ra món, vẫn hoá đơn ấy (§6.1).
- Thu tiền xong thì bàn vẫn chưa trống, phải dọn nữa (`quality/invariants.md` I-003).
- Hoá đơn đã đóng thì không mở lại. Khách quay lại ăn tiếp là một phiên mới (`05-vong-doi.md` §5.6).

## 3. Từng bước, ai làm gì

| Bước | Khách | Người đứng quầy | Bếp, người bưng, người dọn | Máy ghi |
|---|---|---|---|---|
| 1. Gọi món | Quét mã trên bàn, chọn, gửi; hoặc nói miệng | Gọi hộ khi khách nói miệng | | Lượt gọi và giờ gửi. Bàn đang trống thì mở hoá đơn mới |
| 2. Duyệt đơn | Thấy *Chờ quầy duyệt* | Duyệt hoặc từ chối. Quầy tự gọi hộ thì khỏi duyệt (§6.2) | Chưa thấy gì | Duyệt xong món mới xuống bếp |
| 3. Ra món | Thấy *đã ra 5/10 cái* và còn mấy lượt trước mình | Ghi bếp xong, rồi ghi đem ra bao nhiêu | Làm theo mẻ cho nhiều bàn một lúc, bưng ra | Số còn thiếu giảm ở cả hai màn |
| 4. Thu tiền | Trả tiền mặt hoặc chuyển khoản | Bấm *Tính tiền*, nhận tiền, bấm *Đã thu*; hoặc ghi nợ có tên (§6.14) | | Hoá đơn đóng. Chỉ thu suất đã ra đủ (§6.1) |
| 5. Dọn bàn | Chấm sao nếu muốn | Bấm *Đã dọn* | Dọn xong thì báo quầy | Bàn trống, nhận khách mới |

**Đơn web** đi đường riêng (§5.2). Khách phải để lại số điện thoại. Có giờ hẹn thì máy giữ đơn tới 20 phút trước giờ ấy mới cho vào hàng (§6.24).
Nước chấm gói riêng. Tiền thu lúc trao hàng, đơn giao thì thu tại chỗ khách, khách muốn thì được trả trước (§6.3). Không có bước dọn bàn, còn đơn
giao tận nơi có thêm bước *Rời quán*.

### Một buổi sáng dùng trang Vận hành

1. **Mở hàng.** Nhìn mục *Từng bàn*. Dòng đỏ ở đầu mục là bàn còn mở từ hôm trước, xử lý trước khi nhận khách.
2. **Khách vào, gửi món.** Bàn nằm ở nhóm *Duyệt đơn*. Bấm *Cộng thử* nếu muốn xem bếp phải làm thêm bao nhiêu, rồi bấm *Duyệt đơn*. Khách không
   dùng điện thoại thì bấm gọi hộ.
3. **Bếp xong một mẻ.** Ghi bếp xong. Bàn nào có phần trong mẻ ấy thì thẻ hiện *bếp xong 5*.
4. **Bưng.** Bấm *Đem ra*. Máy điền sẵn số bếp đã xong, bưng ít hơn thì bớt xuống. Phân vân bưng cho ai trước thì mở *Theo lượt gọi*.
5. **Khách gọi thêm.** Bàn quay về nhóm *Duyệt đơn*, lượt mới ghi *Lượt 2, Gọi thêm*. Làm lại từ việc 2.
6. **Khách về.** Bấm *Tính tiền*, nhận tiền, bấm *Đã thu*. Khách trả một phần tiền mặt, một phần chuyển khoản thì ghi số của từng phần (§6.18). Dọn
   xong bấm *Đã dọn*.
7. **Cuối buổi.** Mọi thẻ phải hết. Còn bàn nào chưa đóng thì máy nhắc.

Đây là cách dùng theo bản vẽ mới. Trang đang chạy đã duyệt đơn, đem ra, thu tiền và dọn bàn được; riêng bàn ghép thì phải sang màn Sản xuất để
ghi đem ra. Những thứ còn là **đề xuất**: bàn xếp theo năm bước; dòng đỏ ở việc 1; nút *Cộng thử* trên thẻ bàn (nay nằm ở hai khối phía trên) và nút
gọi hộ ngay trên trang này (nay nằm ở trang *Gọi món tại bàn* của quầy) ở việc 2; hàng *Theo lượt gọi* ở việc 4; lời nhắc ở việc 7.

Việc 3 trong bản diễn thử là một nút cho gọn. Trang thật ghi theo từng mẻ ở màn Sản xuất. Bàn chưa ra món nào thì ghi được ngay trong ngăn *Bắt đầu
phục vụ*, còn bàn gọi thêm thì phải sang màn Sản xuất.

<a id="tinh-huong"></a>
## 4. Mười hai tình huống

Số thứ tự trùng với bản diễn thử, nên đọc tới dòng nào thì mở tình huống ấy ra bấm được.

| # | Chuyện xảy ra | Nên xử lý thế nào | Trang đang chạy hôm nay |
|---|---|---|---|
| 1 | Bàn 2 đang ăn, khách mới ngồi bàn 3 | Duyệt, món vào hàng theo giờ gửi | Làm được |
| 2 | Khách cũ gọi thêm, khách mới cũng vừa gửi | Lượt 2 của bàn 2, cùng hoá đơn. Mở *Theo lượt gọi* để chọn bưng cho ai | Gọi thêm được, chưa có hàng chờ để nhìn |
| 3 | Khách mới vào bàn chưa tính tiền | Món đứng riêng, cả nhóm mới chung một hoá đơn. Quầy thu khách trước, dọn, rồi nhận | Món rơi vào hoá đơn của khách trước |
| 4 | Bàn bị bỏ quên từ hôm trước, như Bàn 03 | Thẻ đỏ, nút *Xử lý phiên cũ* | Đóng được, nhưng không ai nhắc |
| 5 | Khách xin bỏ một món | Khách xin, quầy đồng ý hoặc không | Không có nút bớt món |
| 6 | Đang ăn, gọi thêm để mang về | Vào hoá đơn của bàn, kèm chữ *gói mang về* (§6.15) | Chỉ quầy ghi được, ghi rồi không màn nào hiện lại |
| 7 | Đặt trên web, tới lấy | Đứng chung hàng với các bàn, rồi *Trao và thu tiền* | Nhận và làm được, không có nút trao và thu tiền |
| 8 | Đặt trên web, tới nơi lại muốn ngồi | Một nút: huỷ đơn web, gọi lại đúng món vào bàn, giữ giờ đã đặt | Đơn đã duyệt thì không có nút huỷ |
| 9 | Quầy gọi hộ, lát sau khách tự quét mã | Cùng một hoá đơn, không phải chuyển gì | Làm được |
| 10 | Khách quen gọi bằng món yêu thích | *Thêm cả bộ* vào giỏ, quầy vẫn duyệt | Phải thêm từng dòng |
| 11 | Khách về khi còn món chưa ra | Máy hỏi: chờ ra nốt, hay về luôn | Tới bước thu tiền trang mới báo |
| 12 | Hết bàn, khách đứng chờ | Máy chỉ ra ba bàn sắp trống nhất | *Sơ đồ* cho thấy bàn trống, chưa chỉ ra bàn sắp trống |

### Khách cũ gọi thêm và khách mới, bưng cho ai trước

Bàn 2 ngồi từ 08:05 và gọi thêm lúc 08:30. Bàn 3 ngồi xuống, gửi món lúc 08:31, trên bàn chưa có gì. Ba cách xếp cho ba kết quả:

| Cách xếp | Ai đứng đầu | Được gì, mất gì |
|---|---|---|
| Theo giờ gửi | Bàn 2 | Khớp với số *lượt trước bạn* khách đang thấy. Khách mới có lúc phải đợi lượt gọi thêm |
| Theo giờ khách ngồi vào | Bàn 2, kể cả khi gọi thêm lúc 09:00 | Khách cũ luôn được trước. Quán đông thì khách mới đợi lâu |
| Bàn chưa có gì được trước | Bàn 3 | Không ai ngồi lâu trước bàn trống. Khách cũ gọi thêm phải đợi |

Luật đã chốt là *ai tới trước ăn trước*, tính theo lúc khách tới (§6.24). Lời ấy nói về khách, chưa nói tới lượt gọi thêm, nên hai màn đang
hiểu hai kiểu. Nhóm *Bàn đang phục vụ* của quán xếp theo lượt đầu tiên của bàn. Điện thoại khách đếm theo giờ gửi từng lượt (ADR-148 điểm 3,
ADR-158). Người đứng quầy và khách đang nhìn hai thứ tự khác nhau.

**Đề xuất:** xếp theo giờ gửi, kèm dấu *bàn chưa có gì* cho người đứng quầy thấy. Nút *Gấp* vẫn đưa lên đầu. **Cần bạn chọn:** U-166.

### Khách mới ngồi vào bàn chưa tính tiền

Máy không biết người quét mã là ai nên phải hỏi, mà hỏi mọi lần thì phiền. **Đề xuất** chỉ hỏi khi có lý do ngờ khách trước đã về: bàn đã ra
đủ món, đang chờ thanh toán, hoặc phiên mở từ hôm trước. Bàn còn món chưa ra thì người quét gần như chắc là người cùng bàn, nên cho vào thẳng
và để một nút nhỏ *Không phải món của bạn?*.

Khách chọn *Tôi vừa tới, khách trước đã về* thì:

1. Máy không cho họ thấy món và tiền của khách trước. Hôm nay ai quét mã cũng thấy bữa đang mở của bàn (ADR-148 điểm 5).
2. Món của họ đứng riêng và giữ chỗ trong hàng theo giờ đã gửi.
3. Thẻ bàn báo *Khách mới tới*. Quầy bấm *Đón khách mới* rồi làm lần lượt ba việc: thu tiền khách trước, dọn bàn, nhận lượt của khách mới.

Nhóm mới thường có vài điện thoại. Người thứ hai quét mã thì máy hỏi rõ hơn: đi cùng nhóm ngồi từ 07:55, hay nhóm vừa gọi lúc 08:40. Mọi lượt của
nhóm mới vào chung một hoá đơn, quầy chỉ phải nhận một lần. Khách bấm nhầm thì quầy bấm *Cùng một nhóm* để
đưa món về hoá đơn cũ; máy cho xem số tiền cộng lại rồi hỏi một lần nữa, vì gộp rồi thì không tách được.

Bàn đã thu tiền mà chưa dọn cũng theo đường này: khách gửi món trước, dọn xong quầy nhận. Hôm nay khách ở bàn ấy bị từ chối và được bảo gọi nhân
viên. **Cần bạn chọn:** U-164.

### Tính tiền khi còn lượt chưa duyệt

Khách vừa gửi thêm mà quầy đã bấm *Tính tiền* thì lượt ấy dễ mất mà không ai biết. **Đề xuất:** máy bắt trả lời lượt ấy trước, *duyệt rồi chờ ra món* hay
*không nhận, tính tiền luôn*. Quầy không nhận thì điện thoại khách ghi rõ là không nhận và không tính tiền.

### Bàn bị bỏ quên qua ngày

Bàn 03 trong ảnh mở từ sáng 15/12, nên *19070 phút trước* là 13 ngày. Chưa ai đóng phiên ấy, và nó gây ba chuyện:

- Khách mới quét mã bàn 3 sẽ thấy món của khách cũ. Họ gửi món thì món vào chung hoá đơn 480.000đ.
- 42 trong 54 cái chưa ra vẫn cộng vào thanh còn thiếu ở đầu trang, nên bếp tưởng còn phải làm. 12 cái kia là bánh mộc nhĩ, không được cộng vì
  lỗi nói ở [mục 5](#loi-co-san).
- Đóng hôm nay thì 111.000đ tính vào doanh thu hôm nay, trong khi két hôm nay không có số tiền ấy.

**Đề xuất:** đầu mục *Từng bàn* có một dòng đỏ nhắc, thẻ báo đỏ, nút chính đổi thành *Xử lý phiên cũ* với ba lựa chọn là khách đã trả, khách chưa
trả, khách vẫn đang ngồi. Cuối buổi máy nhắc bàn chưa đóng. Máy không tự đóng thay người.
Món chưa ra của bàn ấy không cộng vào thanh còn thiếu và *Bếp cần làm*, mà ghi riêng một dòng *Chưa cộng 54 cái của Bàn 03*.

Khách chưa trả thì phải ghi ai nợ (§6.14), mà để 13 ngày thì thường không còn ai nhớ khách là ai. Luật chưa nói ca này. **Cần bạn chọn:** U-165, gồm
tiền tính vào ngày nào, và không ai nhớ khách thì đóng thế nào.

### Chuyển qua lại giữa tại quán và trên web

*Offline sang online* (tại quán sang trên web) và chiều ngược lại có bốn nghĩa, mỗi nghĩa một đường:

- **Gọi miệng rồi tự quét mã, hoặc ngược lại.** Không phải chuyển gì, cả hai vào chung một hoá đơn.
- **Đang ngồi ăn, muốn mang về thêm.** Gọi thêm món có chữ *gói mang về*, vẫn hoá đơn của bàn, không mở đơn web (§6.15).
- **Đặt trên web, tới nơi lại muốn ngồi.** Luật không cho nối đơn web vào hoá đơn bàn (§6.15). **Đề xuất** một nút *Tới ăn tại quán*: máy huỷ
  đơn web và gọi lại đúng món vào bàn, khách không phải đặt lại, món giữ chỗ theo giờ đã đặt. Đơn đã trả trước thì trả lại tiền rồi thu ở bàn,
  vì ăn tại bàn không có trả trước (§6.3). Chỉ người đang đứng quầy bấm được, vì nút này huỷ đơn (§6.13). Đơn gọi điện đặt trước và đơn giao tận
  nơi cũng đi đường này.
- **Mất mạng giữa buổi.** Web ngừng nhận đơn, quán ghi giấy, có mạng thì gõ lại từng món kèm số bàn (§6.11).

### Bỏ món

Luật đã có: quầy sửa hoặc huỷ đơn được ở bất kỳ lúc nào và để lại vết (§6.19, §6.22), còn khách không tự huỷ (§6.13). Hôm nay máy chủ mới chỉ
huỷ được **cả đơn**, chưa bớt được **một món**, và việc huỷ ấy cũng chưa có nút ở màn nào.

**Đề xuất:** khách bấm *Xin bỏ món* cho phần chưa ra bàn. Đó chỉ là lời xin. Thẻ bàn hiện lời xin, và nếu trong lúc đợi phần ấy đã bưng ra thì ghi rõ.
Quầy bấm *Đồng ý bỏ* hoặc *Không bỏ được*, khách thấy câu trả lời ngay. Quầy tự bớt món thì chọn thêm một lý do. **Cần bạn chọn:** U-167.

### Món yêu thích

Khách đăng nhập đã lưu được món và bộ món, trang quét mã cũng đã có dải yêu thích, nhưng phải thêm từng dòng. **Đề xuất** hai nút: *Thêm cả
bộ* trên trang quét mã, và *Lưu bữa này thành bộ món* sau khi trả tiền. Bộ món chỉ điền sẵn giỏ. Giá vẫn tính theo hôm nay (ADR-145), quầy vẫn
duyệt.

## 5. Thẻ đang chạy vướng ở đâu

Lấy đúng thẻ Bàn 03 trong ảnh. Hình cũ và hình mới đặt cạnh nhau ở
[van-hanh-tung-ban-ui-ux-pro-max-v4.html](van-hanh-tung-ban-ui-ux-pro-max-v4.html).

| Trên thẻ đang ghi | Vì sao vướng | Thẻ mới |
|---|---|---|
| *Đang ra món* | Chỉ một chữ. Không biết bàn đã qua bước nào, lượt nào là gọi thêm | Thanh năm bước, mỗi lượt gọi một dòng |
| *19070 phút trước* | Là 13 ngày, không ai nhẩm ra | *Mở 15/12 lúc 06:11, 13 ngày trước*, khung đỏ |
| *Đã ra 22 / 98 cái* | Cộng lẫn bánh, canh và nước chấm | Bánh, trứng, giò đếm riêng: 22/76 |
| *Tiền đơn 111.000đ, bánh đã ra 111.000đ* | Hai số luôn bằng nhau, vì cùng là phần đã ra | *Thu lúc này 111.000đ*, *cả đơn 480.000đ* |
| *Đem ra* và *Tính tiền* ngang nhau | Dễ bấm nhầm khi còn thiếu 54 cái | Một nút chính theo bước, việc khác nằm riêng |

<a id="loi-co-san"></a>
Khi so thẻ với code, tôi gặp bốn chỗ sai hoặc thiếu của trang đang chạy, không phụ thuộc bản vẽ này:

1. **Ô Mộc nhĩ ghi 0 trong khi thiếu 12.** Trang chỉ nhận nhân tên *Thịt + mộc nhĩ*, mà thực đơn nay có thêm nhân *Mộc nhĩ* (ADR-134), nên 12 bánh
   ấy rơi xuống dòng chữ *12 bánh cuốn*. Thanh còn thiếu sai theo, và điện thoại khách ghi 64 cái thay vì 76. Chỗ sửa:
   `fe/src/app/chu-quan/_components/cot-van-hanh.ts`.
2. **Hai màn xếp hai thứ tự**, như đã nói ở mục 4.
3. **Đơn web nhận được mà không kết thúc được.** Máy chủ đã làm được việc trao và thu tiền, giao xong, hoàn tiền, huỷ đơn đã duyệt, nhưng không màn
   nào có nút. Phần tiền nằm ở việc [P4-08](../../../../../../work/backlog_FE.md#p4-08), chưa ai nhận và không có dòng trong *Ready*; nút huỷ thì chưa
   có việc nào nhắc.
4. **Đơn hẹn giờ có thể nằm im.** Tới giờ thì phải có một máy đang mở trang Quầy, đơn mới xuống bếp. Quán chỉ mở trang Vận hành thì không ai đưa nó
   vào hàng.

## 6. Giao diện đề xuất

### Cho khách

Khách chỉ cần ba câu trả lời: món tới đâu rồi, còn mấy lượt trước mình, phải trả bao nhiêu. Cả ba nằm trên một màn.

- Thanh bốn bước *Đã gửi, Quầy duyệt, Đang ra món, Đủ món*, cùng kiểu với thanh của quán.
- Mỗi lượt gọi một dòng, lượt mới ở trên. Trang quét mã đã có danh sách này; phần thêm là số đã ra của từng lượt, *Đã ra 5/10 cái*.
- *Gọi thêm* nằm ngay dưới. Hôm nay tiến độ món ở trang *Theo dõi món* riêng.
- Hai nút *Xin bỏ món* và *Xin tính tiền* nói đúng việc chúng làm: xin, không phải tự làm.
- Không hứa giờ. Chỉ ghi số lượt, kèm câu *Chỉ để tham khảo* (ADR-148).

### Cho quán

Người đứng quầy nhìn một thẻ là biết bàn ở bước nào và phải bấm gì tiếp.

- **Các bàn xếp thành năm nhóm, đúng trình tự năm bước** (bạn bảo ngày 2026-12-28). Bàn đứng ở bước sớm nhất còn việc chưa xong, nên khách đang
  ăn mà gọi thêm thì bàn quay về nhóm *Duyệt đơn*. Trong một nhóm, ai đợi lâu hơn đứng trên; bàn bỏ quên từ hôm trước đứng cuối nhóm và có dòng
  nhắc đỏ ở đầu mục. Cách chia và cách xếp trong nhóm là ý của Claude.
- Hàng năm ô đầu mục cho biết mỗi bước đang có mấy bàn. Bấm một ô để chỉ xem bước ấy, bấm lại để xem hết.
- Thanh năm bước trên mỗi thẻ.
- Một nút chính, đổi theo bước: *Gọi hộ*, *Duyệt đơn*, *Đem ra*, *Tính tiền*, *Thu 60.000đ*, *Đã dọn xong*.
- **Nút *Cộng thử*** (bạn bảo ngày 2026-12-28) có ở mỗi lượt đang chờ duyệt và ở bàn chưa ra món nào. Bấm thì thanh còn thiếu đầu trang cộng thêm
  phần ấy, để biết nhận thêm thì bếp phải làm bao nhiêu; chọn được nhiều chỗ cùng lúc. Chỉ là xem trước, không ghi gì. Cách đếm giữ đúng trang đang
  chạy (ADR-174).
- *Việc khác* giữ các việc ít gặp: gọi hộ, bỏ món, gói mang về, ghép bàn, đổi bàn.
- **Nút tròn *Sơ đồ*** (bạn bảo ngày 2026-12-28) nằm yên ở góc phải dưới, chỉ trang Vận hành có. Bấm là hiện đủ 15 bàn trong một ngăn; đóng lại
  thì trang vẫn ở chỗ cũ, chạm một ô thì tới thẻ của bàn ấy. Số trên nút là số bàn đang đợi
  quán. Trên trang thật nút phải nằm trên thanh điều hướng đáy, và trên cả nút *Mở trò chuyện* khi quán bật chat, vì nút ấy đang ở đúng góc này.
- **Sơ đồ gom bàn thành bốn nhóm** (bạn bảo ngày 2026-12-28): *Chưa có đơn*, *Chờ duyệt*, *Đang phục vụ*, *Phục vụ xong*. Claude hiểu *phục vụ xong* là
  đã ra đủ món, gồm cả bàn đang ăn, chờ trả tiền và chờ dọn. Mục *Từng bàn* vẫn chia năm bước.
- **Đợi quá 7 phút báo vàng, quá 15 phút báo đỏ** (bạn bảo ngày 2026-12-28), trên sơ đồ và trên thẻ. Tính từ lúc nào là ý của Claude: việc chờ lâu nhất
  của bàn, gồm lượt gọi chưa duyệt hoặc chưa ra đủ, lời xin của khách, chờ trả tiền, chờ dọn. Khách đang ăn thì không báo.
- Ô lọc *Đợi quán* gom các bàn có khách chờ trả lời, chờ trả tiền, và bàn chờ dọn. Dấu ! trên sơ đồ và số trên nút tròn đếm đúng những bàn này.
- Nút *Theo lượt gọi* đổi từ danh sách bàn sang một hàng chờ chung, có cả đơn web.
- Bốn dạng xem, sáu nhãn trạng thái và năm ô còn thiếu giữ nguyên như trang đang chạy. Ô lọc theo sáu trạng thái đổi thành lọc theo năm bước.

**Một điều kéo theo.** Khối *Việc tiếp theo* ở đầu trang đang chạy cũng chia theo bước: đơn chờ duyệt, bàn đang phục vụ, thu tiền, dọn bàn. Bàn đã xếp
theo năm bước, thẻ lại có đủ nút, thì hai khối nói gần như cùng một chuyện, trái với lối *mỗi việc một chỗ* bạn đã chọn cho trang này (ADR-176). **Đề
xuất:** việc của bàn chỉ bấm ở thẻ bàn, mục *Từng bàn* lên ngay dưới thanh còn thiếu, còn *Việc tiếp theo* chỉ giữ đơn không gắn bàn và khách cần gọi lại.
**Cần bạn chọn:** U-169. Hai bản HTML chưa bỏ khối nào: bản diễn thử để nút *Duyệt đơn* ở cả hai nơi cho bạn so.

## 7. Phải dựng thêm gì

Xếp theo thứ tự nên làm. Mức lấy theo `README.md`: L1 là sửa nhỏ; L2 đổi cách quán làm việc hoặc dữ liệu, phải có người khác duyệt; L3 chạm nền
hoặc mở đường tiền mới, phải chốt thiết kế trước khi viết code.

| Thứ tự | Việc | Mức | Cần gì trước |
|---|---|---|---|
| 1 | Sửa ô Mộc nhĩ, câu thời gian, hai số tiền; tách bánh với canh và nước chấm | L1 | Không |
| 2 | Bàn xếp theo năm bước, nút *Cộng thử* trên thẻ, khung đỏ phiên cũ, lời nhắc cuối buổi, hỏi lại khi tính tiền còn thiếu, số bàn trống, khung hết bàn, ô lọc *Đợi quán*, nút tròn mở sơ đồ bốn nhóm, báo vàng báo đỏ | L1 | Không cần dữ liệu mới. Sửa ADR-176 điểm 2, vì điều ấy đang ghi cộng thử một bàn chỉ ở khối *Bếp cần làm*. Chưa có việc 6 thì nhóm *Ra món* xếp theo lượt đầu của bàn, như hôm nay |
| 3 | *Trao và thu tiền*, *Giao xong*, huỷ đơn đã duyệt | L2 | Không, máy chủ đã làm được |
| 4 | Đơn hẹn giờ tự xuống bếp dù quán chỉ mở trang Vận hành | L2 | Không |
| 5 | Nút *Xử lý phiên cũ* | L2 | U-165 |
| 6 | Thanh năm bước, mỗi lượt một dòng, *Theo lượt gọi*, *Gấp* cho bàn, chữ *gói mang về*, số đã ra từng lượt cho khách | L2 | U-166, U-169. Dữ liệu của trang (`GET /service-board`) phải tách theo lượt |
| 7 | Gọi hộ ngay trên trang Vận hành | L1 | Không |
| 8 | Bớt món, *Xin bỏ món*, *Xin tính tiền*, *Tới ăn tại quán* | L2, có ADR | U-167 và việc 3. Đơn huỷ vì khách tới ngồi ăn không được rơi vào danh sách *Cần gọi lại* như mọi đơn web bị huỷ hôm nay (ADR-159) |
| 9 | Khách mới đứng riêng ở bàn chưa đóng | L3 | U-164. Chạm luật một bàn một phiên (I-001) nên phải có ADR trước |
| 10 | Ghép bàn, đổi bàn | L2, có ADR | Ghép đã có luật (§6.16). Đổi bàn chờ U-168 |
| 11 | *Thêm cả bộ*, *Lưu bữa này thành bộ món* | L1 | Điện thoại khách phải tự giữ danh sách món, vì phiên đóng rồi thì trang không đọc lại được bữa ấy |

Nếu chỉ làm được ba việc thì nên làm 1, 2 và 3. Hai việc đầu sửa đúng những gì thấy trong ảnh bạn gửi, thêm hai điều bạn vừa bảo, và không cần luật
mới. Việc 3 để đơn web thu được tiền ngay trên máy.

<a id="cau-hoi"></a>
## 8. Các câu cần bạn chọn

Chọn nhanh nhất là mở [vong-doi-ban.html](vong-doi-ban.html), kéo xuống cuối, bấm *Chép câu trả lời* rồi dán vào khung chat.

| Mã | Câu | Đề xuất |
|---|---|---|
| [U-164](../../../../99-unknowns.md#u-164) | Khách mới quét mã ở bàn khách trước chưa tính tiền, hoặc đã trả mà bàn chưa dọn | Bàn đã đủ món thì máy hỏi. Vừa tới thì món đứng riêng, quầy thu khách trước, dọn xong mới nhận |
| [U-165](../../../../99-unknowns.md#u-165) | Phiên bỏ quên từ hôm trước thì đóng thế nào | Khách đã trả: tiền vào hôm nay kèm ghi chú. Khách chưa trả mà không ai nhớ là ai: ghi là quán mất khoản ấy, kèm lý do. Cuối buổi máy nhắc bàn chưa đóng |
| [U-166](../../../../99-unknowns.md#u-166) | Khách cũ gọi thêm và khách mới, ai trước | Theo giờ gửi, đánh dấu bàn chưa có gì |
| [U-167](../../../../99-unknowns.md#u-167) | Khách tự bấm được gì trên điện thoại | *Xin bỏ món* và *Xin tính tiền*, cả hai chỉ là lời xin. Tự tích được *Gói mang về* |
| [U-168](../../../../99-unknowns.md#u-168) | Khách xin đổi bàn giữa bữa | Quầy bấm, chỉ sang bàn trống đã dọn, cả hoá đơn đi theo |
| [U-169](../../../../99-unknowns.md#u-169) | Việc của một bàn (duyệt, đem ra, thu tiền, dọn) bấm ở thẻ bàn, ở khối đầu trang, hay cả hai | Chỉ ở thẻ bàn. Khối đầu trang chỉ còn đơn web và khách cần gọi lại |

## 9. Tên thư mục

**Đề xuất `vong-doi-ban`**: đúng thứ bạn hỏi, và cùng kiểu chữ nối gạch với các thư mục như `khoan-chi`, `tong-ket`. Hai tên dự phòng là
`luot-khach` và `mot-bua-an`. Cả ba file đang để ở `unname` như bạn bảo. Bạn chọn tên thì đổi thư mục và sửa các đường dẫn trỏ tới nó trong cùng một lượt.
