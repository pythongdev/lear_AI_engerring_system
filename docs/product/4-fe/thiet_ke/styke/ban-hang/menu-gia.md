# Menu & giá: khách trả bao nhiêu, xem hết trên một trang

> **Đề xuất của Claude ngày 2026-12-29 (T-589). Chủ repo đã nhận hướng chung (T-590) và bản bấm thử (T-593) cùng ngày; trang thật dựng ở lane `SMN`. Không phải luật quán, không phải hợp đồng.** Luật quán ở
> `master_plan/shop-facts.md` §4, §6.17 và §8.9. File này nói khác file ấy ở đâu thì file ấy đúng. Giá trong file là giá của §4.3, trùng với máy dev
> ngày 2026-12-29.

Cách chia cả nhóm và nghĩa bốn chữ *món, thành phần, lựa chọn, combo* nằm ở [san-pham.md](san-pham.md#chia-nhom).

**Bản bấm thử:** [ban-hang.html](ban-hang.html) (T-591), mở bằng trình duyệt, số là số mẫu và không ghi vào đâu. Trang này là thẻ *Menu & giá*.

Câu có dấu § là luật quán **đã chốt**, số mục là của `shop-facts.md`. Câu ghi **Đề xuất** là ý của Claude.

## 1. Trả lời ngắn

**Trang này đáng giữ riêng**, vì đây là chỗ duy nhất có thể cho bạn thấy cả bảng giá. Nhưng hôm nay nó mới có một nửa: sáu món lẻ có giá, bảy combo thì
không.

**Nội dung lặp nhiều.** Mỗi món có nhân in bảy dòng giá, trong khi chỉ có ba mức: chay, thịt, nhiều nhân. Cả trang dài hơn bốn màn điện thoại.

**Chỗ nguy hiểm nhất là đổi giá gốc xong, combo vẫn bán giá cũ.** Đúng luật, vì giá combo đặt riêng (§8.9). Nhưng trang không nói ra, nên bạn dễ tưởng đã đổi
xong.

**Đề xuất:** một bảng ba cột *Chay, Thịt, Nhiều nhân* như bảng giá bạn vẫn đọc (§4.3), có đủ món lẻ và combo. Chạm một món để đổi giá gốc. Trước khi lưu, máy
nói món nào đổi theo và combo nào không.

## 2. Bốn loại giá, và loại nào kéo theo loại nào

| Loại giá | Có bao nhiêu | Đổi giữa giờ bán | Đổi thì ảnh hưởng | **Không** ảnh hưởng |
|---|---|---|---|---|
| Giá gốc của thành phần | 6 | Được, tính từ lúc lưu (§6.17) | Món lẻ dùng thành phần ấy | Combo |
| Phụ thu của lựa chọn | 9 | Được (§6.17) | Món lẻ có lựa chọn ấy | Combo |
| Giá combo | 7 | Không, chỉ ngoài giờ bán (§8.9) | Combo ấy | Món lẻ |
| Phụ thu trong combo | 78 | Không, chỉ ngoài giờ bán (§8.9) | Combo ấy | Món lẻ |

Lượt gọi trước lúc đổi giữ giá cũ, lượt sau tính giá mới, kể cả khi cùng một hoá đơn (§6.17).

Con số 78 là chỗ mệt nhất: mỗi món có nhân trong mỗi combo có sáu mức riêng. Đổi phụ thu của *Thịt* từ 1.000đ lên 1.500đ nghĩa là sửa một ô ở món lẻ và 13 ô
nằm rải trong bảy combo.

<a id="vi-du"></a>
## 3. Ví dụ: tăng giá trứng chín thêm 1.000đ

Quán đổi giá khoảng một năm một lần (§8.9 D39), nên không ai nhớ hết các bước. Đó là lý do máy phải nhắc.

**Hôm nay:**

1. Mở Menu & giá, đổi giá gốc *Trứng chín* từ 8.000đ lên 9.000đ, ghi lý do. *Bánh trứng chín* bán lẻ lên giá ngay.
2. Hai combo có trứng chín là *Đầy đủ trứng chín* và *Suất trứng chín* vẫn bán 26.000đ và 20.000đ. Không dòng chữ nào nói điều này.
3. Bạn phải tự nhớ, đợi hết giờ bán, sang trang Combo, mở từng combo, sửa giá và ghi lý do.

**Đề xuất:**

1. Chạm *Bánh trứng chín*, gõ 9.000. Máy ghi ngay dưới ô: *Đổi ngay: Bánh trứng chín. Không đổi theo: Đầy đủ trứng chín 26.000đ, Suất trứng chín 20.000đ.*
2. Lưu xong, đầu trang có dòng *2 combo cần xem lại giá*. Dòng ấy ở lại tới khi bạn sửa, hoặc bấm *Giữ giá cũ*.
3. Đang giờ bán thì dòng ấy ghi thêm *sửa được sau 11 giờ*.

Máy chỉ nhắc, không tự đổi giá combo, vì giá ấy do bạn đặt (§8.9).

<a id="tinh-huong"></a>
## 4. Tám tình huống

| # | Chuyện xảy ra | Nên xử lý thế nào | Trang đang chạy hôm nay |
|---|---|---|---|
| 1 | Muốn xem cả bảng giá | Món lẻ, combo, phụ thu trên một trang | Không có combo |
| 2 | Tăng giá một thành phần | Nói rõ món nào đổi, combo nào không | Đổi được, không nói gì về combo |
| 3 | Tăng phụ thu nhân | Sửa ở Topping, máy nêu combo chưa đổi theo | Sửa ở đây, không nói gì về combo |
| 4 | Đổi giá lúc 9 giờ sáng | Cho lưu, nhắc rằng lượt gọi sau mới tính giá mới | Cho lưu, không nhắc |
| 5 | Gõ nhầm 90.000 thay vì 9.000 | Hiện giá cũ cạnh giá mới, chênh nhiều thì hỏi lại | Lưu luôn |
| 6 | Khách hỏi vì sao hôm nay đắt hơn hôm qua | Xem lại ai đổi, lúc nào, từ bao nhiêu | Máy có giữ vết, chưa trang nào đọc lại |
| 7 | Món đã ngừng bán | Không nằm ở bảng giá | Đúng |
| 8 | Hai loại nhân có phụ thu khác nhau | Món ấy tách thêm một dòng | Vẫn đúng, vì đang in đủ bảy dòng |

Dòng 4: luật bắt máy nhắc là luật đổi **thành phần** của suất (§6.17), không phải đổi giá. Câu nhắc khi đổi giá là **đề xuất**.

## 5. Trang đang chạy vướng ở đâu

Đo trên trang thật ở bề rộng điện thoại 390 px.

| Trên trang đang có | Vì sao vướng | Nên |
|---|---|---|
| Trang dài 3.419 px | Hơn bốn màn mới hết sáu món và ba nhóm phụ thu | Bảng ba cột, mỗi món một dòng |
| 32 dòng giá món lẻ | Loại nhân không đổi giá (§4.6), nên bốn trong bảy dòng của mỗi món có nhân là lặp | Gom lựa chọn cùng giá vào một cột |
| *Giá bán* và *thành phần* chữ như nhau | *Trứng chín × 1 · 8.000đ* là giá gốc, dễ đọc nhầm là giá bán | Giá gốc chỉ hiện trong ngăn đổi giá |
| *Đổi số lượng* ở mỗi món | Đây là đổi thứ bếp làm, không phải đổi giá | Đưa sang Sản phẩm |
| *Ngừng bán* ở mỗi món | Bấm xong món biến mất, trang này không có nút bán lại | Đưa sang Sản phẩm |
| *Đổi phụ thu* cả với lựa chọn 0đ của Rau | Canh không có phần nhận nhân, đặt bao nhiêu cũng không cộng ([topping.md](topping.md#loi-co-san)) | Bỏ ở đây, sửa ở Topping |
| *4.000đ* ở đây, *26.000 đ* ở Combo | Hai cách viết tiền trong cùng một nhóm trang | Một cách: *26.000đ* |

Điểm tốt nên giữ: mọi chỗ bấm đã đủ cao, mỗi lần đổi mở một hộp thoại nhỏ có lý do, và lưu xong luôn đọc lại số từ máy chủ.

## 6. Giao diện đề xuất

Đóng ngăn khi đang ghi dở, nút lùi, tìm kiếm và màn hẹp theo [luật chung của bốn trang](san-pham.md#luat-chung).

### Bảng giá

```text
Menu & giá                   [ Xem như khách ]
2 combo cần xem lại giá                     ›

MÓN LẺ              Chay    Thịt   Nhiều nhân
Bánh cuốn          3.000   4.000     5.000  ›
Bánh trứng chín    8.000   9.000    10.000  ›
Bánh trứng tái     8.000   9.000    10.000  ›
Bánh trứng vàng    8.000   9.000    10.000  ›
Giò bán rời        9.000  một giá           ›
Canh bánh cuốn         0  không tính tiền   ›

COMBO               Chay    Thịt   Nhiều nhân
Đầy đủ trứng chín 26.000  30.000    34.000  ›
Suất giò          21.000  25.000    29.000  ›
Suất trứng chín   20.000  25.000    30.000  ›
…

PHỤ THU mỗi phần nhận nhân   [ Sửa ở Topping ]
Thịt, Thịt + mộc nhĩ, Mộc nhĩ          +1.000
Nhiều nhân                      thêm   +1.000
```

- Cột sinh ra từ giá thật: những lựa chọn cùng giá thì gom chung một cột. Loại nhân nào có giá riêng thì món ấy thêm một dòng, để bảng không bao giờ giấu giá.
- Mọi con số do máy chủ tính. Trang không tự cộng, kể cả giá combo có nhân.
- Chạm món lẻ thì đổi giá gốc tại chỗ. Chạm combo thì mở hộp *Sửa combo* của trang Combo.
- Trên máy tính, combo đứng cột bên phải món lẻ để thấy hết trong một màn.

### Ngăn đổi giá

```text
Đổi giá gốc · Trứng chín
Đang là 8.000đ
Giá mới            [ 9.000 ]     tăng 1.000đ

Đổi ngay
  Bánh trứng chín
Không đổi theo, sửa ở Combo ngoài giờ bán
  Đầy đủ trứng chín 26.000đ
  Suất trứng chín   20.000đ

Lý do              [                     ]
[ Huỷ ]                        [ Lưu giá mới ]
```

Mức *tăng 1.000đ* là hiệu của hai giá gốc, để bạn bắt được lúc gõ thừa số 0. Trang đang có luật không tự làm phép tính với tiền
(`docs/product/4-fe/01-khung-fe.md` §6), nên bước dựng phải xin ngoại lệ, hoặc chỉ đặt giá cũ cạnh giá mới.

### Lịch sử giá

**Đề xuất** cuối ngăn có *Các lần đổi trước*: ngày, từ bao nhiêu, thành bao nhiêu, lý do. Máy đã giữ những vết này, chỉ chưa có đường đọc ra.

## 7. Phải dựng thêm gì

Mức lấy theo `README.md`: L1 là sửa nhỏ, L2 chạm tiền hoặc dữ liệu nên phải có người khác duyệt.

Đã chia thành bước ngày 2026-12-29 (T-593), sổ ở [backlog-soan-menu.md](../../../../../../work/backlog-soan-menu.md). Thứ tự làm thật theo sổ ấy, không theo cột đầu.

| Thứ tự | Việc | Mức | Cần gì trước | Bước |
|---|---|---|---|---|
| 1 | Ngăn đổi giá nêu tên món đổi theo và combo không đổi theo | L1 | Không, danh sách combo đã đọc được | SMN-03 |
| 2 | Bảng giá ba cột, có combo; một cách viết tiền | L1 | Không, giá combo lấy qua cửa tính thử đang có | SMN-11 |
| 3 | Bỏ *Ngừng bán*, *Đổi số lượng* và *Đổi phụ thu* khỏi trang | L1 | Làm cùng việc 3 của [san-pham.md](san-pham.md) và việc 2 của [topping.md](topping.md), để không việc nào mất chỗ bấm | SMN-11 |
| 4 | Dòng *combo cần xem lại giá* ở lại tới khi xử lý, và nút *Giữ giá cũ* | L2 | Máy chủ phải so được lần đổi giá gốc với lần đổi giá combo | SMN-15 |
| 5 | Lịch sử giá | L2 | Đường đọc vết mới ở máy chủ | SMN-16 |

Việc 1 nên làm đầu tiên: nhỏ nhất mà chặn đúng chỗ dễ mất tiền nhất.

## 8. Câu đã chọn

Trang này không có câu riêng. Việc giá combo không tự đổi theo giá gốc là luật bạn đã chốt (§8.9), bản này chỉ thêm lời nhắc. Cách chia cả nhóm là
[U-175](../../../../99-unknowns.md#u-175).
