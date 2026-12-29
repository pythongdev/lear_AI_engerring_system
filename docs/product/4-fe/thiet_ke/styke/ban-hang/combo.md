# Combo: vài món bán chung một giá

> **Đề xuất của Claude ngày 2026-12-29 (T-589). Chủ repo đã nhận hướng chung (T-590) và bản bấm thử (T-593) cùng ngày; trang thật dựng ở lane `SMN`. Không phải luật quán, không phải hợp đồng.** Luật quán ở
> `master_plan/shop-facts.md` §4 và §8.9. File này nói khác file ấy ở đâu thì file ấy đúng. Trang được xem là bản đang chạy ở máy dev ngày 2026-12-29,
> có bảy combo.

Cách chia cả nhóm trang và nghĩa bốn chữ *món, thành phần, lựa chọn, combo* nằm ở [san-pham.md](san-pham.md#chia-nhom).

**Bản bấm thử:** [ban-hang.html](ban-hang.html) (T-591), mở bằng trình duyệt, số là số mẫu và không ghi vào đâu. Trang này là thẻ *Combo*.

Câu có dấu § là luật quán **đã chốt**, số mục là của `shop-facts.md`. Câu ghi **Đề xuất** là ý của Claude.

## 1. Trả lời ngắn

**Đây là trang tốt nhất trong năm trang, nên giữ khung.** Có ô lọc, ô tìm, danh sách riêng cho điện thoại, mọi chỗ bấm đều đủ cao. Hộp thoại *Sửa combo* ba phần
là cách bạn đã chọn ngày 2026-11-10 (ADR-142), bản này không đổi.

**Thiếu ba điều về nội dung.** Trang không nói combo nào khách đang không thấy. Combo mới lập bán ngay khi chưa đặt phụ thu. Combo đã ẩn thì không hiện lại được.

**Về thiết kế,** chữ còn nhỏ, và hộp *Sửa combo* dài gần ba màn với 24 ô, trong đó 12 ô phụ thu xếp thành một cột.

**Đề xuất:** thêm một nhãn trạng thái đúng với điều khách thấy, đặt phụ thu ngay lúc lập combo, và bày phụ thu thành bảng nhỏ thay cho 12 ô.

## 2. Khách trả bao nhiêu cho một combo

Giá combo là giá bạn đặt, cộng mức phụ thu của từng món trong combo nhân với số suất của món ấy (§8.9 lượt tám). *Đầy đủ trứng chín*, khách chọn nhân thịt lượng thường:

| Phần | Số suất | Mức | Cộng |
|---|---|---|---|
| Giá combo | | | 26.000đ |
| Bánh cuốn, nhân thịt | 3 | 1.000đ | 3.000đ |
| Bánh trứng chín, nhân thịt | 1 | 1.000đ | 1.000đ |
| Giò bán rời | 1 | không có nhân | 0đ |
| **Khách trả** | | | **30.000đ** (§4.8 ca 9) |

Ba điều hay nhầm, cả ba đã chốt ở §8.9:

- Giá combo **không** tự đổi khi giá món đổi. Đổi giá món rồi thì phải xem lại combo, xem [menu-gia.md](menu-gia.md#vi-du).
- Lựa chọn chưa đặt mức thì cộng **0đ**, combo vẫn bán.
- Sửa món, giá và phụ thu của combo **chỉ làm ngoài giờ bán**. Lập combo mới và ẩn combo thì lúc nào cũng được.

<a id="tinh-huong"></a>
## 3. Chín tình huống

| # | Chuyện xảy ra | Nên xử lý thế nào | Trang đang chạy hôm nay |
|---|---|---|---|
| 1 | Lập combo mới lúc 8 giờ sáng | Đặt luôn phụ thu khi lập, hoặc để *chưa bán* | Bán ngay với phụ thu 0đ, mà phải đợi hết giờ bán mới đặt được |
| 2 | Hết giò giữa buổi | Combo có giò ghi *Khách không thấy, vì Giò bán rời đang ngừng bán* | Vẫn ghi *Hiển thị*, chỉ có nhãn nhỏ *Ngừng bán* ở dòng món |
| 3 | Đổi giá combo lúc 9 giờ | Nói trước *Sửa được sau 11 giờ*, khoá nút lưu | Cho điền hết, bấm lưu mới từ chối |
| 4 | Đổi món trong combo | Đơn cũ giữ nguyên | Làm được |
| 5 | Thêm loại nhân mới ở Topping | Combo ghi *chưa đặt mức cho Tôm* | Cộng 0đ, không ai báo |
| 6 | Muốn biết combo rẻ hơn mua rời bao nhiêu | Hiện giá mua rời bên cạnh | Không có |
| 7 | Ẩn một combo rồi muốn bán lại | Nút *Hiện lại* | Không có nút. Phải lập combo mới từ đầu |
| 8 | Lập hai combo trùng tên | Báo ngay ở ô tên | Lưu được, khách thấy hai combo cùng tên |
| 9 | Đổi giá và phụ thu trong một lượt | Lưu xong phần này, hộp thoại còn mở để làm phần kia | Lưu một phần là hộp thoại đóng, phải mở lại |

Dòng 1 là chỗ mất tiền: khách chọn nhân thịt, nhiều nhân cho mọi cái bánh trong combo mới mà không trả thêm đồng nào, tới tận 11 giờ.

## 4. Trang đang chạy vướng ở đâu

Đo trên trang thật ở bề rộng điện thoại 390 px.

| Trên trang đang có | Vì sao vướng | Nên |
|---|---|---|
| 41 chỗ chữ 10 px, 33 chỗ chữ 12 px | Dưới mức 14 px đã chốt cho trang chủ quán (ADR-152) | Từ 14 px |
| *6 phụ thu* cạnh mỗi món | Đếm cả hai mức 0đ, và không cho biết cộng bao nhiêu | *Thịt +1.000đ, nhiều nhân thêm +1.000đ* |
| Hai nút *Chi tiết* và *Sửa* ở mỗi combo | Hai cửa vào gần như cùng một chỗ, mỗi combo cao gần 250 px | Chạm cả dòng để mở |
| Hộp *Sửa combo* 24 ô, 12 ô là phụ thu | Nhãn dài kiểu *Bánh cuốn · Nhân · Thịt + mộc nhĩ*, rất khó dò | Bảng: mỗi món một cột, mỗi lựa chọn một dòng |
| Chữ *Thành phần combo* | Trùng với *thành phần* của món, là thứ bếp làm | *Món trong combo* |
| *Hiển thị* ở mọi dòng | Nói điều bình thường, mà sai khi món bên trong đã ngừng | Chỉ ghi khi khách không thấy |
| *26.000 đ* | Các trang khác viết *26.000đ* | Một cách viết |

## 5. Giao diện đề xuất

Đóng ngăn khi đang ghi dở, nút lùi, tìm kiếm và màn hẹp theo [luật chung của bốn trang](san-pham.md#luat-chung).

### Danh sách

```text
Combo                          [ + Lập combo ]
7 combo đang bán             [ Xem như khách ]

[ Đang bán 7 ] [ Khách không thấy 0 ] [ Đã ẩn 0 ]
[ Tìm tên… ]            Thẻ · Danh sách · Gọn

┌──────┐ Đầy đủ trứng chín         30.000đ ›
│ ảnh  │ 3 bánh cuốn, 1 trứng chín, 1 giò
└──────┘ chay 26.000đ, nhiều nhân 34.000đ
┌──────┐ Suất giò                  25.000đ ›
│ ảnh  │ 1 giò, 4 bánh cuốn
└──────┘ ⚠ Khách không thấy: Giò đang ngừng bán
```

- Giá to là giá nhân thịt lượng thường, vì đó là lựa chọn mặc định (§4.6), thứ khách hay trả nhất. Giá chay và nhiều nhân đứng dưới. Cả ba do máy chủ tính.
- *Khách không thấy* là ô lọc riêng, tách khỏi *Đã ẩn*, vì cách sửa khác nhau: một bên là bán lại món, một bên là hiện lại combo.
- Có nút chuyển dạng *Thẻ, Danh sách, Gọn* như các danh sách khác của quán.

### Sửa combo

Giữ ba phần và ba nút lưu bạn đã chọn. Đổi ba chỗ:

1. Đang giờ bán thì đầu hộp có dòng *Đang giờ bán, sửa được sau 11 giờ*, nút lưu của phần giá và phần phụ thu khoá sẵn. Phần ảnh vẫn dùng được.
2. Lưu xong một phần thì hộp thoại còn mở, phần ấy ghi *Đã lưu*.
3. Phụ thu bày thành bảng:

```text
Phụ thu mỗi suất       Bánh cuốn   Trứng chín
                          ×3           ×1
Thịt                   [ 1.000 ]   [ 1.000 ]
Thịt + mộc nhĩ         [ 1.000 ]   [ 1.000 ]
Mộc nhĩ                [ 1.000 ]   [ 1.000 ]
Nhiều nhân, thêm       [ 1.000 ]   [ 1.000 ]
Chay, Thường                 0đ          0đ

[ Lấy mức của món lẻ ]
```

*Lấy mức của món lẻ* điền sẵn mức ở trang Topping vào các ô để bạn soát rồi mới lưu. Nút này gỡ được phần mệt nhất khi đổi phụ thu cả quán.

### Lập combo

**Đề xuất** ba bước: chọn món và số suất, đặt giá (có giá mua rời bên cạnh để so), đặt phụ thu điền sẵn theo món lẻ. Lưu xong combo ở trạng thái *chưa bán*; xem lại rồi bấm *Bắt đầu bán*.

## 6. Phải dựng thêm gì

Mức lấy theo `README.md`: L1 là sửa nhỏ, L2 chạm tiền hoặc dữ liệu nên phải có người khác duyệt.

Đã chia thành bước ngày 2026-12-29 (T-593), sổ ở [backlog-soan-menu.md](../../../../../../work/backlog-soan-menu.md). Thứ tự làm thật theo sổ ấy, không theo cột đầu.

| Thứ tự | Việc | Mức | Cần gì trước | Bước |
|---|---|---|---|---|
| 1 | Lập combo kèm phụ thu trong cùng một lần lưu | L2 (tiền) | Cửa lập combo ở máy chủ nhận thêm mức phụ thu | SMN-04 |
| 2 | Nhãn *Khách không thấy* kèm lý do; ô lọc riêng | L1 | Không, dữ liệu đã có | SMN-09 |
| 3 | Bảng phụ thu, nút *Lấy mức của món lẻ*, báo lựa chọn chưa đặt mức | L1 | Không | SMN-10 |
| 4 | Báo trước khi đang giờ bán; lưu một phần không đóng hộp thoại | L1 | Không. Biết giờ bán qua đường đọc trạng thái nhận đơn đang có; lúc quán tạm dừng nhận đơn thì đường ấy không nói giờ, khi đó giữ câu nhắc như hôm nay | SMN-10 |
| 5 | Cỡ chữ, chạm cả dòng để mở, giá theo nhân, một cách viết tiền | L1 | Không | SMN-09 |
| 6 | Hiện lại combo đã ẩn | L2 | Không, đã chọn | SMN-13 |
| 7 | Combo *chưa bán*; chặn tên trùng; giá mua rời | L2 | Việc 1 | SMN-14, SMN-13, SMN-04 |

Trong lúc chờ việc 1, cách an toàn là lập combo mới sau 11 giờ rồi đặt phụ thu ngay.

<a id="cau-hoi"></a>
## 7. Câu đã chọn

[U-177](../../../../99-unknowns.md#u-177): combo và danh mục đã ẩn **hiện lại được**, giống món đã ngừng và topping đã ẩn (§8.9). Hiện lại đúng combo cũ, kèm lý do, và máy
nhắc xem lại giá vì giá có thể đã cũ.
