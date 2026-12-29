# Topping: khách chọn thêm được gì, mỗi thứ cộng bao nhiêu

> **Đề xuất của Claude ngày 2026-12-29 (T-589). Chủ repo đã nhận hướng chung (T-590) và bản bấm thử (T-593) cùng ngày; trang thật dựng ở lane `SMN`. Không phải luật quán, không phải hợp đồng.** Luật quán ở
> `master_plan/shop-facts.md` §4.4, §4.6 và §8.9. File này nói khác file ấy ở đâu thì file ấy đúng. Trang được xem là bản đang chạy ở máy dev ngày
> 2026-12-29, có ba nhóm và chín lựa chọn.

Cách chia cả nhóm trang và nghĩa bốn chữ *món, thành phần, lựa chọn, combo* nằm ở [san-pham.md](san-pham.md#chia-nhom).

**Bản bấm thử:** [ban-hang.html](ban-hang.html) (T-591), mở bằng trình duyệt, số là số mẫu và không ghi vào đâu. Trang này là thẻ *Topping*.

Câu có dấu § là luật quán **đã chốt**, số mục là của `shop-facts.md`. Câu ghi **Đề xuất** là ý của Claude.

## 1. Trả lời ngắn

**Trang này đáng giữ riêng**, vì một lựa chọn dùng chung cho nhiều món. Đổi phụ thu của *Thịt* là đổi giá bốn món lẻ một lúc.

**Có một ô tích nguy hiểm.** Lúc thêm lựa chọn mới, tích nhầm ô *Nhân* trong phần *cho chọn thêm* là khách mất phần chọn nhân ở **mọi** món, và không có nút nào
gỡ lại. Nên khoá ô ấy trước mọi việc khác của trang, xem [mục 5](#loi-co-san).

**Nội dung thiếu đúng nút cần nhất.** Trang hiện mức phụ thu mà không cho sửa; muốn sửa phải sang Menu & giá. Trang cũng không nói lựa chọn mới sẽ cộng 0đ trong mọi combo.

**Về thiết kế,** ba biểu mẫu *Thêm lựa chọn* luôn mở, chiếm hơn nửa trang cho một việc hiếm khi làm.

**Đề xuất:** mỗi nhóm là một thẻ gọn, chạm lựa chọn để đổi phụ thu hoặc ẩn, biểu mẫu thêm chỉ mở khi bấm.

## 2. Ba nhóm lựa chọn chạy thế nào

| Nhóm | Hiện khi nào | Lựa chọn | Mặc định |
|---|---|---|---|
| Nhân | Món có phần nhận nhân | Chay, Thịt, Thịt + mộc nhĩ, Mộc nhĩ | Thịt (§4.6) |
| Lượng nhân | Khách chọn nhân khác *Chay* (§4.6) | Thường, Nhiều nhân | Thường (§4.6) |
| Rau | Chỉ canh bánh cuốn (§4.4) | Không rau, Ít rau, Nhiều rau | Ít rau (§4.6) |

**Tiền cộng thêm bằng mức phụ thu nhân với số phần nhận nhân của món** (§4.4). Món lẻ hôm nay món nào cũng có một phần, nên *Thịt +1.000đ* là cộng đúng 1.000đ. Trong combo
thì khác: mức của combo do bạn đặt riêng ở trang Combo (§8.9), đổi ở đây không kéo theo.

Từ đó ra ba điều dễ bất ngờ:

- Đổi *Thịt* từ 1.000đ lên 1.500đ thì món lẻ đổi ngay, bảy combo giữ mức cũ.
- Thêm loại nhân mới, ví dụ *Tôm +3.000đ*, thì món lẻ cộng 3.000đ, còn combo cộng **0đ** tới khi bạn đặt mức cho từng combo (§8.9 lượt tám).
- Canh không có phần nhận nhân, nên đặt *Nhiều rau +2.000đ* thì khách vẫn trả 0đ.

<a id="tinh-huong"></a>
## 3. Tám tình huống

| # | Chuyện xảy ra | Nên xử lý thế nào | Trang đang chạy hôm nay |
|---|---|---|---|
| 1 | Thêm loại nhân mới | Hỏi tên, mức, và *có cho chọn lượng nhân không*. Lưu xong nêu combo chưa đặt mức | Thêm được, không nói gì về combo |
| 2 | Đổi phụ thu của *Thịt* | Chạm vào sửa ngay, nêu món đổi theo và combo không đổi theo | Phải sang Menu & giá |
| 3 | Hết mộc nhĩ | Ẩn *Mộc nhĩ* và *Thịt + mộc nhĩ*, có lý do, mai bật lại | Làm được, từng cái một |
| 4 | Hết thịt | Phải đổi mặc định sang loại khác rồi mới ẩn được *Thịt* | Không có nút ẩn, không nói vì sao, cũng chưa có chỗ đổi mặc định |
| 5 | Gõ sai tên lựa chọn | Đổi tên, đơn cũ giữ tên cũ | Không có nút. Phải ẩn đi rồi thêm cái mới |
| 6 | Muốn canh nhiều rau tính thêm tiền | Nói rõ máy chưa thu được tiền rau | Cho đặt mức, nhưng khách vẫn trả 0đ |
| 7 | Tích nhầm ô *cho chọn thêm* | Không cho tích nhóm luôn hiện sẵn | Lưu được, mọi món mất phần chọn nhân |
| 8 | Đặt tên trùng trong một nhóm | Báo ngay ở ô tên | Làm được |

## 4. Trang đang chạy vướng ở đâu

Đo trên trang thật ở bề rộng điện thoại 390 px.

| Trên trang đang có | Vì sao vướng | Nên |
|---|---|---|
| Ba biểu mẫu *Thêm lựa chọn* luôn mở | Trang dài 2.205 px mà chỉ có chín lựa chọn | Một nút *Thêm* ở mỗi nhóm |
| 22 trong 25 chỗ bấm thấp hơn 44 px | Dễ bấm trượt, trái mức đã chốt cho trang chủ quán (ADR-152) | Từ 44 px |
| *mỗi phần nhận nhân* lặp ở cả chín dòng | Chữ dài đẩy nút *Ẩn* xuống dòng dưới, chỗ thì bên phải, chỗ thì bên trái | Ghi một lần ở đầu nhóm |
| *Không rau · +0 đ mỗi phần nhận nhân* | Rau không liên quan gì tới nhân | Nhóm Rau ghi *không tính tiền* |
| *Mặc định* và *Cho chọn Lượng nhân* chữ xám liền nhau | Đọc như một câu, khó hiểu | Nhãn riêng, câu dễ hiểu hơn |
| Lựa chọn mặc định không có nút *Ẩn* | Trông như thiếu nút | Ghi *Đang là mặc định nên không ẩn được* |

<a id="loi-co-san"></a>
## 5. Ba lỗi có sẵn, không phụ thuộc bản vẽ

Tôi đọc ra từ code, chưa bấm thử vì bấm là ghi vào dữ liệu của bạn.

1. **Ô *cho chọn thêm* có thể làm mất phần chọn nhân của mọi món.** Ô này sinh ra để loại nhân mới mở được nhóm *Lượng nhân* (§8.9, 2026-10-19). Nhưng nó cho tích cả
   những nhóm đang luôn hiện. Ví dụ thêm *Rất nhiều nhân* vào nhóm *Lượng nhân* rồi tích *Nhân*: từ lúc ấy nhóm *Nhân* chỉ hiện khi khách đã chọn *Rất nhiều nhân*, mà muốn chọn cái
   đó thì phải có nhân trước. Khách không chọn được nhân nữa, món nào cũng bán giá chay. Máy chủ không chặn (`be/internal/menu/service.go`, hàm `ThemLuaChon`), và
   không có cửa nào gỡ điều kiện đã tích, ẩn lựa chọn ấy cũng không gỡ được.
2. **Phụ thu của Rau không bao giờ được cộng.** Máy nhân mức với số phần nhận nhân (`be/internal/gia/service.go`), canh có 0 phần. Hôm nay cả ba lựa chọn rau đều 0đ (§4.4) nên
   chưa ai bị sai tiền.
3. **Lựa chọn mới cộng 0đ trong combo mà không trang nào nhắc.** Cộng 0đ là đúng luật (§8.9 lượt tám). Thiếu là thiếu lời nhắc.

## 6. Giao diện đề xuất

Đóng ngăn khi đang ghi dở, nút lùi, tìm kiếm và màn hẹp theo [luật chung của bốn trang](san-pham.md#luat-chung).

### Danh sách

```text
Topping
Mức cộng cho mỗi phần nhận nhân. Combo có mức riêng.

NHÂN · 4 món lẻ dùng                 [ + Thêm ]
  Chay                                 0đ    ›
  Thịt             Mặc định       +1.000đ    ›
  Thịt + mộc nhĩ                  +1.000đ    ›
  Mộc nhĩ                         +1.000đ    ›

LƯỢNG NHÂN · hiện khi chọn nhân khác Chay
                                     [ + Thêm ]
  Thường           Mặc định            0đ    ›
  Nhiều nhân                      +1.000đ    ›

RAU · chỉ canh bánh cuốn, không tính tiền
                                     [ + Thêm ]
  Không rau                                  ›
  Ít rau           Mặc định                  ›
  Nhiều rau                                  ›

1 lựa chọn đã ẩn                             ›
```

Dòng *đã ẩn* chỉ hiện khi có lựa chọn bị ẩn.

### Chạm một lựa chọn

```text
Mộc nhĩ · nhóm Nhân
Phụ thu mỗi phần   [ 1.500 ]    đang là 1.000đ

Đổi ngay
  Bánh cuốn · Bánh trứng chín, tái, vàng
Không đổi theo, sửa ở Combo ngoài giờ bán
  7 combo đang để 1.000đ                     ›

Lý do              [                     ]
[ Huỷ ]                               [ Lưu ]

[ Ẩn lựa chọn này ]
```

### Thêm lựa chọn

- Nhóm *Nhân* hỏi đúng một câu: *Khách chọn nhân này thì có được chọn lượng nhân không?*, chọn sẵn *Có*.
- Hai nhóm kia không hỏi câu ấy, vì không có nhóm nào phụ thuộc vào chúng.
- Lưu xong, máy ghi *Tôm đang cộng 0đ trong 7 combo* kèm nút sang trang Combo.

## 7. Phải dựng thêm gì

Mức lấy theo `README.md`: L1 là sửa nhỏ, L2 chạm tiền hoặc dữ liệu nên phải có người khác duyệt.

Đã chia thành bước ngày 2026-12-29 (T-593), sổ ở [backlog-soan-menu.md](../../../../../../work/backlog-soan-menu.md). Thứ tự làm thật theo sổ ấy, không theo cột đầu.

| Thứ tự | Việc | Mức | Cần gì trước | Bước |
|---|---|---|---|---|
| 1 | Khoá ô *cho chọn thêm*: chỉ nhóm vốn đã có điều kiện mới tích được, chặn ở cả máy chủ và màn hình | L2 (tiền) | Không | SMN-02 |
| 2 | Đổi phụ thu ngay tại trang, nêu món đổi theo và combo không đổi theo | L1 | Không. Làm cùng việc 3 của [menu-gia.md](menu-gia.md) | SMN-08 |
| 3 | Thẻ gọn, biểu mẫu thêm chỉ mở khi bấm, cỡ chỗ bấm, chữ của nhóm Rau | L1 | Không | SMN-08 |
| 4 | Báo combo chưa đặt mức cho lựa chọn mới | L1 | Không. Làm cùng việc 3 của [combo.md](combo.md) | SMN-08 |
| 5 | Đổi tên lựa chọn; đổi mặc định của nhóm | L2, có ADR | Cửa mới ở máy chủ. §8.9 ghi muốn ẩn lựa chọn mặc định thì phải đổi mặc định trước; đó là cách đọc của phiên, chưa ai xác nhận | SMN-18 |

Từ giờ tới lúc việc 1 xong: thêm lựa chọn vào nhóm *Nhân* thì chỉ tích *Lượng nhân*; thêm vào hai nhóm kia thì đừng tích gì.

## 8. Câu đã chọn

Trang này không có câu riêng. Muốn thu tiền rau thì đó là luật mới, vì hôm nay cả ba lựa chọn rau đều 0đ (§4.4); cần thì bạn nói, tôi mở câu hỏi riêng. Cách chia cả nhóm là
[U-175](../../../../99-unknowns.md#u-175).
