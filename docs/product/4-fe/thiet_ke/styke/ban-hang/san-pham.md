# Sản phẩm: quán bán món gì, mỗi món làm từ những gì

> **Đề xuất của Claude ngày 2026-12-29 (T-589). Chủ repo đã nhận hướng chung (T-590) và bản bấm thử (T-593) cùng ngày; trang thật dựng ở lane `SMN`. Không phải luật quán, không phải hợp đồng.** Luật quán ở
> `master_plan/shop-facts.md` §4, §6.17 và §8.9. File này nói khác file ấy ở đâu thì file ấy đúng. Trang được xem là bản đang chạy ở máy dev
> ngày 2026-12-29, có sáu món, bảy combo và một danh mục.

Nhóm *Bán hàng* có năm trang, mỗi trang một file. File này đọc trước vì [mục 2](#chia-nhom) nói về cách chia cả nhóm:

- **Sản phẩm** (file này): món, ảnh, thứ bếp phải làm, bán hay ngừng bán.
- [menu-gia.md](menu-gia.md): mọi giá khách phải trả.
- [danh-muc.md](danh-muc.md): menu khách xếp thành mấy nhóm.
- [combo.md](combo.md): vài món bán chung một giá.
- [topping.md](topping.md): nhân, lượng nhân, rau, và mỗi thứ cộng bao nhiêu.

**Bản bấm thử:** [ban-hang.html](ban-hang.html) (T-591), mở bằng trình duyệt, số là số mẫu và không ghi vào đâu. Trang này mở đầu tiên.

Câu có dấu § là luật quán **đã chốt**, số mục là của `shop-facts.md`. Câu ghi **Đề xuất** là ý của Claude.

## 1. Trả lời ngắn

**Chia năm trang như ảnh bạn gửi: chưa hợp lý.** Tên năm trang dễ hiểu, nhưng ranh việc chưa rõ. Ba việc bấm được ở hai trang bằng hai biểu mẫu
khác nhau, hai việc khác lại bị xẻ đôi, nửa trang này nửa trang kia. Trang Danh mục thì liệt kê đúng sáu món của trang Sản phẩm. **Đề xuất** còn
bốn trang: đưa Danh mục vào Sản phẩm, và mỗi việc chỉ sửa ở một trang.

**Nội dung: đủ để sửa sáu món đang bán, chưa đủ để thêm món mới.** Món thêm bằng nút *Thêm món* hôm nay lên menu khách và tính tiền được, nhưng bếp
không nhận được việc, và khách không chọn được nhân. Bạn đừng dùng nút ấy để bán thật trước khi sửa xong [hai lỗi đầu ở mục 5](#loi-co-san).

**Thiết kế: trang này vướng nhất trong năm trang khi dùng điện thoại.** Bảng rộng hơn màn hình nên nút *Cập nhật* nằm hẳn ngoài màn, phải kéo ngang
mới thấy. **Đề xuất** đổi bảng thành danh sách, chạm một món là mở món ấy.

**Nếu chỉ làm được ba việc cho cả nhóm** thì nên làm theo thứ tự này: sửa cho món mới xuống được bếp, khoá ô tích nguy hiểm ở trang Topping
([topping.md, mục 5](topping.md#loi-co-san)), rồi cho trang Menu & giá báo combo nào chưa đổi giá theo
([menu-gia.md, mục 3](menu-gia.md#vi-du)).

<a id="chia-nhom"></a>
## 2. Nhóm Bán hàng nên chia thế nào

### Năm việc đang chồng nhau

| Việc | Hôm nay bấm ở | Chuyện xảy ra |
|---|---|---|
| Đổi giá gốc | Sản phẩm và Menu & giá | Hai biểu mẫu khác nhau cho cùng một con số |
| Ngừng bán | Sản phẩm và Menu & giá | Ngừng ở Menu & giá thì món biến khỏi trang ấy, muốn bán lại phải biết đường sang Sản phẩm |
| Chuyển danh mục | Sản phẩm và Danh mục | Hai biểu mẫu khác nhau cho cùng một việc |
| Món gồm những gì | Thêm ở Sản phẩm, đổi số lượng ở Menu & giá | Một việc bị xẻ đôi |
| Phụ thu của nhân | Thêm và ẩn ở Topping, đổi mức ở Menu & giá | Trang Topping hiện số tiền mà không có nút sửa số ấy |

### Mỗi việc một trang

**Đề xuất:** mỗi việc có đúng một trang để sửa. Trang khác cần số ấy thì chỉ hiện, kèm một đường dẫn sang nơi sửa.

| Trang | Trả lời câu hỏi | Sửa ở đây | Chỉ hiện |
|---|---|---|---|
| Sản phẩm | Quán bán món gì, bếp làm gì? | Tên, ảnh, thứ bếp làm và số lượng, nhóm lựa chọn, danh mục, ngừng bán, bán lại | Giá, combo có món này |
| Combo | Món nào bán chung một giá? | Tên, ảnh, món và số suất, giá, phụ thu trong combo, ẩn | Giá mua rời |
| Topping | Khách chọn thêm được gì? | Lựa chọn, mức phụ thu, ẩn, bật lại | Combo nào chưa đặt mức |
| Menu & giá | Khách trả bao nhiêu? | Giá gốc | Mọi giá còn lại, kể cả combo và phụ thu |

Giá combo ở lại trang Combo vì bạn đã chọn hộp thoại *Sửa combo* ba phần ngày 2026-11-10 (§8.9 lượt chín, ADR-142).

### Ba cách chia

| Cách | Bấm thế nào | Được gì, mất gì |
|---|---|---|
| **A. Bốn trang, Danh mục vào trong Sản phẩm** (đã chọn) | Đầu mỗi nhóm món có nút sửa danh mục ngay đó | Bớt một trang trùng. Danh mục không còn lối vào riêng |
| B. Giữ năm trang, chỉ vạch lại ranh | Như hôm nay, bỏ biểu mẫu trùng | Ít việc nhất. Danh mục vẫn là danh sách thứ hai của cùng sáu món |
| C. Một trang *Món* có bốn thẻ | Chuyển thẻ thay vì chuyển trang | Mọi thứ một chỗ. Trang nặng, và combo với món lẻ vẫn là hai danh sách khác nhau |

**Đã chọn A** (chủ repo, 2026-12-29, [U-175](../../../../99-unknowns.md#u-175)). Quán có sáu món và một danh mục; khi quán có vài chục món thì nên xem lại B.

### Tên nhóm và thứ tự

Nhóm tên là *Bán hàng*, nhưng bán hàng thật diễn ra ở trang Vận hành; bốn trang này chỉ để soạn menu. Đã chọn cùng lúc: đổi tên nhóm thành *Thực đơn* và xếp *Sản
phẩm, Combo, Topping, Menu & giá*: soạn món trước, xem giá sau cùng. Tên *Bán hàng* là Claude đặt ngày 2026-12-25 (T-572, T-573), không phải lời bạn.

<a id="bon-chu"></a>
## 3. Bốn chữ hay lẫn

| Chữ | Là gì | Ví dụ | Giá từ đâu |
|---|---|---|---|
| Món | Thứ khách gọi lẻ được | Bánh trứng chín | Cộng từ thành phần và phụ thu (§4.6) |
| Thành phần | Thứ bếp làm ra | 1 quả trứng chín, làm ở trạm tráng bánh và gấp bánh | Giá gốc, là giá chay (§4.2) |
| Lựa chọn | Thứ khách chọn trên một món | Thịt, Nhiều nhân, Ít rau | Phụ thu cho mỗi phần nhận nhân (§4.4) |
| Combo | Vài món bán chung một giá | Đầy đủ trứng chín | Giá đặt riêng, **không** cộng từ món (§8.9) |

Sáu món hôm nay, món nào cũng có đúng một thành phần, tên gần như trùng tên món. Vì thế cột *Thành phần* trông như thừa. Nó chỉ có ích khi quán bán một
món gồm nhiều thứ. Trang Combo lại dùng chữ *thành phần* để chỉ món trong combo; **đề xuất** gọi là *món trong combo* cho khỏi lẫn.

<a id="tinh-huong"></a>
## 4. Chín tình huống

| # | Chuyện xảy ra | Nên xử lý thế nào | Trang đang chạy hôm nay |
|---|---|---|---|
| 1 | Gần Tết, thêm một món mới có nhân (§8.9 D38) | Khai món, chọn trạm bếp, chọn nhóm khách được chọn, soát giá rồi mới bán | Lên menu nhưng bếp không thấy, khách không chọn được nhân |
| 2 | Món mới dùng thứ bếp đã làm, như bánh cuốn | Chọn từ danh sách thành phần có sẵn | Gõ *Bánh cuốn* thì bị từ chối vì trùng tên |
| 3 | Hết giò giữa buổi | Trước khi ngừng, máy nói rõ *4 combo có giò cũng ngừng theo* | Bốn combo biến khỏi menu khách, không ai báo |
| 4 | Có giò trở lại | *Bán lại*, máy nói combo nào trở lại theo | Bán lại được, combo tự trở lại, không ai báo |
| 5 | Đổi từ 1 thành 2 cái bánh, lúc 9 giờ sáng | Máy nhắc đang giờ bán rồi vẫn cho lưu (§6.17) | Phải sang Menu & giá. Câu nhắc hiện cả lúc quán đã nghỉ |
| 6 | Gắn nhầm một thành phần vào món | Gỡ ra, có lý do | Không có nút gỡ |
| 7 | Đổi tên món | Đơn cũ giữ tên cũ | Làm được |
| 8 | Đổi ảnh | Chọn ảnh, xem trước, lưu | Làm được |
| 9 | Muốn xem menu đúng như khách thấy | Một nút *Xem như khách* | Phải tự mở trang của khách |

Con số ở dòng 3 lấy từ dữ liệu máy dev: ngừng *Giò bán rời* thì bốn combo nghỉ theo, ngừng *Bánh cuốn* thì cả bảy combo nghỉ.

## 5. Trang đang chạy vướng ở đâu

Đo trên trang thật ở bề rộng điện thoại 390 px.

| Trên trang đang có | Vì sao vướng | Nên |
|---|---|---|
| Bảng sáu cột rộng 668 px trong khung 364 px | Nút *Cập nhật* bắt đầu ở điểm 592, ngoài màn hình. Người mới không biết trang sửa được món | Danh sách, chạm cả dòng để mở |
| Cột *Danh mục*, *Trạng thái*, *Thành phần* | Sáu dòng ghi giống nhau hoặc lặp tên món | Chỉ ghi khi khác thường, như *Ngừng bán* |
| Ngăn *Cập nhật* có sáu biểu mẫu nối nhau | 12 ô nhập, sáu ô *Lý do*, sáu nút lưu, dài gấp đôi màn hình. Dễ điền chỗ này mà bấm lưu chỗ kia | Mở từng phần, mỗi lúc một biểu mẫu |
| Chữ 9, 10 và 12 px; 13 trong 16 chỗ bấm thấp hơn 44 px | Khó đọc, dễ bấm trượt. Cũng trái mức đã chốt cho trang chủ quán (ADR-152) | Chữ từ 14 px, chỗ bấm từ 44 px |
| Tiêu đề và nút *Thêm món* dính sát hai mép màn | Trông như bị cắt | Dùng lề chung như trang Combo |
| Câu *mọi món dùng chung thành phần này đổi giá theo* | Đúng với món lẻ, sai với combo | Nói rõ combo không đổi theo |

<a id="loi-co-san"></a>
Khi đọc code, tôi gặp bốn chỗ sai hoặc thiếu, không phụ thuộc bản vẽ. Tôi chưa bấm *Thêm món* để thử, vì bấm là ghi vào dữ liệu của bạn:

1. **Món mới không xuống bếp.** Nút *Thêm món* không hỏi trạm nào làm, và máy chủ lưu thành phần không có trạm. Việc bếp chỉ sinh ra cho thành phần có
   trạm (`be/internal/sanxuat/sql/no_don/thanh_phan.sql`), còn phần tính tiền coi thứ không có trạm là đã ra bàn rồi (`be/internal/phien/sql/tong_tien.sql`).
   Kết quả là quán thu được tiền món bếp chưa từng thấy. Lưu rồi thì không có chỗ nào gắn trạm thêm. ADR-130 đã ghi chỗ hở này từ 2026-10-26, chưa có
   việc nào nhận sửa.
2. **Món mới có nhân thì khách không chọn được nhân.** Ô *nhận nhân* chỉ đổi cách nhân tiền; không có chỗ nào gắn nhóm *Nhân* vào món. Luật quán nói món
   nhận nhân thì phải hiện nhóm nhân (§4.8 ca 14).
3. **Thành phần mới chỉ chọn được một trạm**, trong khi bánh cuốn và trứng đều qua hai trạm, tráng bánh và gấp bánh. Thêm một loại bánh mới thì một trong hai
   trạm không thấy việc.
4. **Ngừng bán một món làm combo biến mất mà không báo.** Trang Combo vẫn ghi *Hiển thị* cho combo khách không còn thấy.

Ngoài ra dòng mô tả trang này trong `docs/product/4-fe/01-khung-fe.md` §2 đã cũ: nó nói trang không bày giá, còn trang thật có. Bước dựng lại trang phải viết lại dòng ấy.

## 6. Giao diện đề xuất

<a id="luat-chung"></a>
### Luật chung của cả bốn trang

Thêm 2026-12-29 (T-592), sau lượt rà bằng skill `ui-ux-pro-max`. Bản bấm thử đã làm đúng như vậy; lúc dựng trang thật thì giữ nguyên.

- **Không mất phần đang ghi.** Đang ghi dở mà chạm ra ngoài, bấm đóng, bấm lùi hay mở phần khác thì máy hỏi *Bỏ phần đang ghi?*. Nút *Ghi tiếp* nằm đúng chỗ
  tay quen bấm *Lưu*. Không ghi gì, đã lưu xong, hay chính bạn bấm *Thôi*, *Huỷ* thì không hỏi.
- **Nút lùi của máy đóng ngăn trước**, lùi lần nữa mới về trang trước. Quay về một trang thì đứng đúng chỗ đang cuộn dở.
- **Tìm không ra thì chỉ chỗ.** Gõ *giò* trong lúc giò đang ngừng, máy nói món ấy ở ô *Ngừng bán* kèm nút sang đó, không nói là quán không có.
- **Bấm nhầm thì gỡ được.** *Giữ giá cũ* có nút *Hoàn tác* trong tám giây. *Giữ giá cũ* và *Sửa giá* nặng ngang nhau, vì máy không nên nghiêng về bên nào.
- **Enter là lưu**, trừ ngừng bán và ẩn: hai việc ấy phải bấm nút. Đang gõ dở dấu tiếng Việt thì Enter chưa tính.
- **Nhìn rõ, chạm thấy đổi.** Viền ô nhập và vòng chọn bàn phím đậm từ 3:1 so với nền. Chạm vào dòng, thẻ hay nút nào thì chỗ ấy đổi màu ngay.
- **Màn hẹp và máy xoay ngang vẫn dùng được.** Ở 320 px nút lọc xuống hàng chứ không trốn sang phải, thẻ combo còn một cột. Xoay ngang thì ảnh bìa co lại.

### Danh sách món

```text
Sản phẩm                          [ Thêm món ]
6 món đang bán               [ Xem như khách ]

[ Đang bán 6 ] [ Ngừng bán 0 ]   [ Tìm tên… ]
                    Thẻ · Danh sách · Gọn

Món lẻ · 6 món                         [ ⋯ ]
┌──────┐ Bánh cuốn                  4.000đ ›
│ ảnh  │ nhân thịt, lượng thường
└──────┘ có trong 7 combo
┌──────┐ Giò bán rời                9.000đ ›
│ ảnh  │ có trong 4 combo
└──────┘
```

- Chạm cả dòng là mở món. Giá hiện ra là giá mặc định, nhân thịt lượng thường (§4.6).
- *Ngừng bán* là một ô lọc riêng, để tìm lại món cũ mà bán lại.
- Dấu ⋯ cạnh tên nhóm chứa việc của Danh mục, xem [danh-muc.md](danh-muc.md).
- Có nút chuyển dạng *Thẻ, Danh sách, Gọn* như các danh sách khác của quán.
- Trên máy tính giữ bảng, bỏ ba cột lặp, bấm một dòng thì món mở ở bên phải.

### Mở một món

```text
‹ Bánh trứng chín                  Đang bán
[ ảnh lớn ]                     [ Đổi ảnh ]

Tên và danh mục                       [ Sửa ]
  Bánh trứng chín · Món lẻ
Bếp làm                               [ Sửa ]
  1 × Trứng chín · Tráng bánh, Gấp bánh
  Nhận nhân
Khách chọn                            [ Sửa ]
  Nhân · Lượng nhân
Giá                         [ Đổi ở Menu & giá ]
  Chay 8.000 · Thịt 9.000 · Nhiều nhân 10.000
Trong 2 combo
  Đầy đủ trứng chín · Suất trứng chín

[ Ngừng bán món này ]
```

Bấm *Sửa* ở phần nào thì chỉ phần ấy mở ra biểu mẫu, nên lúc nào cũng chỉ có một ô *Lý do* và một nút lưu. Bấm *Ngừng bán* thì máy nêu tên các combo sẽ
nghỉ theo trước khi hỏi lý do.

### Thêm món, ba bước

1. **Món gì.** Tên và danh mục.
2. **Bếp làm gì.** Chọn thành phần có sẵn, hoặc tạo mới với giá gốc và **một hay nhiều trạm**. Chưa chọn trạm thì không đi tiếp được.
3. **Khách chọn gì.** Có thành phần nhận nhân thì *Nhân* và *Lượng nhân* được chọn sẵn.

Lưu xong, máy hiện giá từng lựa chọn để bạn soát, kèm nút thêm ảnh. **Đề xuất** món mới bắt đầu ở trạng thái *chưa bán*, soát xong bạn mới bấm *Bắt đầu bán*.

## 7. Phải dựng thêm gì

Xếp theo thứ tự nên làm. Mức lấy theo `README.md`: L1 là sửa nhỏ, L2 đổi dữ liệu hoặc cách quán làm việc nên phải có người khác duyệt.

Đã chia thành bước ngày 2026-12-29 (T-593), sổ ở [backlog-soan-menu.md](../../../../../../work/backlog-soan-menu.md). Thứ tự làm thật theo sổ ấy, không theo cột đầu.

| Thứ tự | Việc | Mức | Cần gì trước | Bước |
|---|---|---|---|---|
| 1 | *Thêm món* hỏi trạm và nhóm lựa chọn, dùng được thành phần có sẵn; thành phần mới gắn được nhiều trạm | L2, có ADR | Máy chủ và dữ liệu phải đổi: gắn nhóm lựa chọn chưa để lại vết (ADR-130) | SMN-01 |
| 2 | Danh sách thay bảng ở điện thoại, chữ và chỗ bấm đúng cỡ, *Xem như khách* | L1 | Không | SMN-05 |
| 3 | Ngăn một món mở từng phần; đưa *Đổi số lượng* về đây, bỏ biểu mẫu giá gốc trùng | L1 | Làm cùng việc 3 của [menu-gia.md](menu-gia.md) | SMN-06, SMN-11 |
| 4 | Báo combo nghỉ theo trước khi ngừng bán, và combo trở lại khi bán lại | L1 | Không, dữ liệu đã có | SMN-06 |
| 5 | Món mới ở trạng thái *chưa bán*; nút gỡ thành phần | L2 | Việc 1 | SMN-14, SMN-17 |
| 6 | Gộp Danh mục, đổi tên nhóm và thứ tự trên thanh điều hướng | L1 | Không, đã chọn | SMN-07 |

Từ giờ tới lúc việc 1 xong, nên cho nút *Thêm món* hiện một câu cảnh báo.

<a id="cau-hoi"></a>
## 8. Câu đã chọn

[U-175](../../../../99-unknowns.md#u-175): nhóm này còn **bốn trang** (A), mỗi việc chỉ sửa ở một trang.

Hai câu khác của nhóm nằm ở trang của nó: thứ tự món trên menu khách ở [danh-muc.md](danh-muc.md#cau-hoi), hiện lại combo đã ẩn ở
[combo.md](combo.md#cau-hoi).
