# Danh mục: menu khách xếp thành mấy nhóm

> **Đề xuất của Claude ngày 2026-12-29 (T-589). Chủ repo đã nhận hướng chung (T-590) và bản bấm thử (T-593) cùng ngày; trang thật dựng ở lane `SMN`. Không phải luật quán, không phải hợp đồng.** Luật quán ở
> `master_plan/shop-facts.md` §4.9 và §8.9. File này nói khác file ấy ở đâu thì file ấy đúng. Trang được xem là bản đang chạy ở máy dev ngày
> 2026-12-29, có đúng một danh mục là *Món lẻ*.

Cách chia cả nhóm trang nằm ở [san-pham.md](san-pham.md#chia-nhom).

**Bản bấm thử:** [ban-hang.html](ban-hang.html) (T-591), mở bằng trình duyệt, số là số mẫu và không ghi vào đâu. Danh mục nằm ở dấu ⋯ cạnh tên nhóm món, và ở nút cuối trang Sản phẩm.

Câu có dấu § là luật quán **đã chốt**, số mục là của `shop-facts.md`. Câu ghi **Đề xuất** là ý của Claude.

## 1. Trả lời ngắn

**Danh mục cần có, nhưng chưa cần một trang riêng.** Trang này liệt kê đúng sáu món mà trang Sản phẩm đã liệt kê, cũng theo nhóm. Bốn việc của nó là
thêm, đổi tên, ẩn danh mục và chuyển món; việc cuối trang Sản phẩm đã có. **Đề xuất** đưa ba việc còn lại vào đầu mỗi nhóm ở trang Sản phẩm.

**Thiếu việc quan trọng nhất là xếp thứ tự.** Bạn chưa chọn được nhóm nào, món nào đứng trước trên menu khách. Máy đang tự xếp nhóm theo tên.

**Thiết kế gọn, dễ hiểu**, nhưng nút nhỏ, và nút *Chuyển danh mục* hiện ở cả sáu món dù quán chỉ có một danh mục, bấm vào không có gì để chọn.

## 2. Danh mục đổi gì trên menu khách

| Chỗ hiện | Nhóm xếp theo | Món trong nhóm xếp theo |
|---|---|---|
| Menu của khách | Tên danh mục, rồi *Món khác*, rồi *Combo* cuối cùng | Món tạo trước đứng trước, *Canh bánh cuốn* luôn cuối |
| Trang Sản phẩm và Danh mục | Tên danh mục, rồi *Chưa xếp danh mục* | Tên món |
| Trang Menu & giá | Không chia nhóm | Món tạo trước đứng trước |

Cùng sáu món mà có hai thứ tự, nên nhìn trang của mình bạn không biết khách thấy món nào trước.

Ba điều hay nhầm:

- **Combo không nằm trong danh mục nào.** Nó là một nhóm riêng, luôn đứng dưới món lẻ, đúng lời đã chốt (§4.9).
- **Danh mục chưa có món nào thì khách không thấy.** Thêm danh mục xong phải chuyển món vào mới hiện ra.
- **Ẩn danh mục không ẩn món.** Món của nó rơi xuống nhóm *Món khác* và vẫn bán. Muốn ngừng bán thì ngừng ở trang Sản phẩm.

<a id="tinh-huong"></a>
## 3. Bảy tình huống

| # | Chuyện xảy ra | Nên xử lý thế nào | Trang đang chạy hôm nay |
|---|---|---|---|
| 1 | Gần Tết, thêm nhóm *Đặc sản* | Thêm nhóm, chuyển món vào, chọn chỗ đứng | Thêm được. *Đặc sản* tự đứng trên *Món lẻ* vì xếp theo tên |
| 2 | Muốn *Bánh cuốn* luôn đứng đầu | Kéo lên đầu, hoặc bấm mũi tên | Không làm được. Nó đang đứng đầu vì được tạo trước |
| 3 | Đổi tên danh mục | Sửa ngay ở tên nhóm, có lý do | Làm được |
| 4 | Đặt tên trùng | Báo ngay ở ô tên | Làm được |
| 5 | Ẩn danh mục còn món bên trong | Nói rõ mấy món sẽ sang *Món khác* và **vẫn bán** | Có nói món về nhóm chưa xếp, không nói vẫn bán |
| 6 | Ẩn nhầm, muốn hiện lại | Bấm *Hiện lại*, món trở về chỗ cũ | Không có nút. Phải tạo nhóm mới rồi chuyển từng món |
| 7 | Thêm món mới mà quên chọn danh mục | Không cho lưu | Đúng: lúc thêm món phải chọn |

## 4. Trang đang chạy vướng ở đâu

Đo trên trang thật ở bề rộng điện thoại 390 px.

| Trên trang đang có | Vì sao vướng | Nên |
|---|---|---|
| Sáu nút *Chuyển danh mục* | Quán có một danh mục nên danh sách đích trống trơn | Chỉ hiện khi có từ hai danh mục |
| 11 trong 14 chỗ bấm thấp hơn 44 px | Dễ bấm trượt, trái mức đã chốt cho trang chủ quán (ADR-152) | Từ 44 px |
| Biểu mẫu *Thêm danh mục* luôn mở ở cuối trang | Việc cả năm làm một lần mà chiếm chỗ mỗi ngày | Một nút, bấm mới mở |
| Khối *Chưa xếp danh mục · Chưa có món* | Khung trống không giúp gì | Chỉ hiện khi có món chưa xếp |
| Không ghi nhóm nào khách thấy trước | Phải mở trang khách để xem | Xếp đúng thứ tự khách thấy |
| Mỗi món chỉ có tên | Món cùng họ tên gần giống nhau, như ba loại bánh trứng | Kèm ảnh nhỏ |

Điểm tốt nên giữ: đủ câu báo khi đang tải, mất mạng hay lỗi, và lỗi thì vẫn giữ bản đọc trước kèm giờ.

## 5. Giao diện đề xuất

Đóng ngăn khi đang ghi dở, nút lùi, tìm kiếm và màn hẹp theo [luật chung của bốn trang](san-pham.md#luat-chung).

### Nằm trong trang Sản phẩm

```text
Sản phẩm                          [ Thêm món ]

Món lẻ · 6 món                         [ ⋯ ]
  Bánh cuốn                         4.000đ ›
  …
                              ┌──────────────┐
                              │ Đổi tên      │
                              │ Xếp thứ tự   │
                              │ Ẩn nhóm này  │
                              └──────────────┘
Đặc sản · 2 món                        [ ⋯ ]
  …
[ + Thêm danh mục ]
```

- Bấm ⋯ rồi chọn việc thì ngăn nhỏ mở ra, mỗi lần một biểu mẫu.
- *Chuyển sang nhóm khác* nằm trong ngăn của từng món, phần *Tên và danh mục*.
- Nhóm đã ẩn gom vào một dòng *1 nhóm đã ẩn* ở cuối, mở ra có nút *Hiện lại*.

### Xếp thứ tự

```text
Xếp thứ tự menu
Khách thấy đúng thứ tự này. Combo luôn ở dưới cùng.

Món lẻ                              [ ↑ ] [ ↓ ]
   Bánh cuốn                        [ ↑ ] [ ↓ ]
   Bánh trứng chín                  [ ↑ ] [ ↓ ]
Đặc sản                             [ ↑ ] [ ↓ ]

[ Huỷ ]                       [ Lưu thứ tự ]
```

Dùng nút mũi tên chứ không chỉ kéo thả, vì kéo trên điện thoại dễ thành cuộn trang. Bấm lưu một lần cho cả thứ tự.

### Nếu bạn giữ trang riêng

Giữ danh sách nhóm và số món mỗi nhóm, bỏ danh sách từng món kèm nút chuyển, vì việc ấy đã có ở Sản phẩm. Trang còn đúng hai việc: đặt tên nhóm và xếp thứ tự.

## 6. Phải dựng thêm gì

Mức lấy theo `README.md`: L1 là sửa nhỏ, L2 đổi dữ liệu nên phải có người khác duyệt.

Đã chia thành bước ngày 2026-12-29 (T-593), sổ ở [backlog-soan-menu.md](../../../../../../work/backlog-soan-menu.md). Thứ tự làm thật theo sổ ấy, không theo cột đầu.

| Thứ tự | Việc | Mức | Cần gì trước | Bước |
|---|---|---|---|---|
| 1 | Bỏ nút *Chuyển danh mục* khi chỉ có một nhóm; chỗ bấm đúng cỡ; nói rõ món vẫn bán khi ẩn nhóm | L1 | Không | SMN-07 |
| 2 | Đưa ba việc vào trang Sản phẩm; `/chu-quan/danh-muc` chuyển hướng về đó | L1 | Làm cùng việc 6 của [san-pham.md](san-pham.md) | SMN-07 |
| 3 | Chủ quán xếp thứ tự nhóm và món; mọi trang theo cùng thứ tự | L2, có ADR | Dữ liệu cần thêm chỗ giữ thứ tự | SMN-12 |
| 4 | Hiện lại danh mục đã ẩn, món về chỗ cũ | L2 | Không, đã chọn | SMN-13 |

<a id="cau-hoi"></a>
## 7. Câu đã chọn

- [U-175](../../../../99-unknowns.md#u-175): *Danh mục* **không còn là trang riêng**, nằm trong trang Sản phẩm.
- [U-176](../../../../99-unknowns.md#u-176): **chủ quán tự xếp thứ tự** nhóm và món trên menu khách, combo vẫn luôn ở dưới.
- [U-177](../../../../99-unknowns.md#u-177): danh mục và combo đã ẩn **hiện lại được**, có lý do. Phần của combo ở [combo.md](combo.md#cau-hoi).
