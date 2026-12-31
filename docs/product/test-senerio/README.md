# Kịch bản bấm thử theo bốn vai

Bốn mươi kịch bản để một người lần lượt đóng vai khách tại quán, khách online, người đứng quầy và chủ quán, rồi tự kiểm máy
làm đúng hay sai. Không cần biết code: mỗi bước nói bấm gì và phải thấy gì, chữ **in đậm** là chữ hiện trên màn.

| File | Vai | Số kịch bản |
|---|---|---|
| [01-khach-tai-quan.md](01-khach-tai-quan.md) | Khách quét mã, đi một mình hay đi nhóm, gọi thêm, phàn nàn | 10 |
| [02-khach-online.md](02-khach-online.md) | Khách đặt web, nhận hàng, huỷ, phàn nàn | 9 |
| [03-dung-quay.md](03-dung-quay.md) | Người đứng quầy | 8 |
| [04-chu-quan.md](04-chu-quan.md) | Chủ quán | 13 |

Phía quán chỉ dùng các trang dưới `/chu-quan/`. Chỗ nào buộc phải ra ngoài thì kịch bản nói rõ. Thư mục này không đặt ra luật
nào: giá và luật của quán đọc ở `master_plan/shop-facts.md`. Các bước đã đi thử ngày 2026-12-30 trên commit `04ca2522`.

Không muốn tự bấm thì để máy bấm thay: mỗi kịch bản có một lệnh ở [test-command](test-command/README.md), ví dụ
`docs/product/test-senerio/test-command/KTQ-1/chay.sh --xem`. Ngày 2027-01-01 máy đã tự đi hết bốn mươi kịch bản, và bảng nào khác máy thì đã sửa
theo máy.

Kết quả lần đi thử 2026-12-30, chỗ sai, chỗ thiếu và chỗ nên đổi thiết kế: [bao-cao-2026-12-30.md](bao-cao-2026-12-30.md).

## 1. Bật máy

Mở Docker Desktop, rồi chạy ở thư mục gốc của repo. Lần đầu:

```bash
make setup
make seed-thu
make ma-qr-so-ban
make dev
```

`make dev` chiếm luôn cửa sổ lệnh ấy. Mở cửa sổ lệnh thứ hai, chạy `make tai-khoan-dev` để có tài khoản đăng nhập. Những lần
sau chỉ cần `make dev`.

Muốn làm lại từ máy trắng thì chạy `make reset` trước. Lệnh ấy **xoá hết dữ liệu thử trên máy**, kể cả tài khoản.

`make dev` cho đặt món cả ngày, không theo giờ bán. Chỉ KOL-9 và bước 7 của CHU-13 cần luật giờ bán; cách bật ghi ngay trong
hai kịch bản ấy.

Mọi lệnh để chạy lại phần kiểm, kể cả dựng máy sạch bên cạnh máy đang dùng: [test-command/README.md](test-command/README.md).

## 2. Mở ba cửa sổ

Mỗi vai một cửa sổ riêng, vì một trình duyệt chỉ nhớ được một người đăng nhập.

| Cửa sổ | Vai | Làm gì |
|---|---|---|
| Trình duyệt thường | Quầy | Mở `http://localhost:3000/nhan-vien/dang-nhap`, đăng nhập `quay@quan.test`, **đánh dấu** ô *Đăng nhập tại quầy*, rồi mở `http://localhost:3000/chu-quan/van-hanh` |
| Cửa sổ ẩn danh | Khách | Mở `http://localhost:3000/ban/3` (số cuối là số bàn) hoặc `http://localhost:3000/dat-mon` |
| Trình duyệt khác, ví dụ Safari | Chủ quán | Cũng trang đăng nhập ấy, `chu@quan.test`, **không** đánh dấu, rồi mở `http://localhost:3000/chu-quan/hom-nay` |

Mật khẩu ở [tai-khoan-dev.md](../../command/tai-khoan-dev.md). Trong các bảng, địa chỉ viết gọn như `/ban/3` nghĩa là
`http://localhost:3000/ban/3`. Muốn cầm iPhone thật thì xem [ket-boi-iphone.md](../../command/ket-boi-iphone.md).

Hai chỗ dễ vấp:

- **Cửa sổ quầy phải đăng nhập trước.** Mở thẳng một trang `/chu-quan/` khi chưa đăng nhập thì bản chạy thử tự cho vào bằng chủ
  quán, và nhiều nút của quầy sẽ bị từ chối. Góc trên phải ghi *Người đứng quầy · đang đứng quầy*.
- **Luôn để trang Vận hành của quầy mở.** Đóng nó vài giây là máy coi như quán không nhìn thấy đơn và không nhận món nữa. Thấy
  dòng *Quán đang không thấy đơn* thì bấm **Mở lại nhận đơn**.

## 3. Cách đọc hình

![Ví dụ: ba bước đầu của KTQ-1](hinh/ktq-1a.webp)

Mỗi hình là ảnh chụp từ máy. Số trong vòng tròn là số bước trong bảng, khung đỏ là chỗ cần bấm. Màu cho biết đang nhìn màn của
ai: xanh dương là khách, cam là quầy, xanh lá là chủ quán. Hai nút nổi *Mở trò chuyện* và *Sơ đồ* được giấu trong hình cho đỡ
che chữ.

Hình chụp trước khi sửa `T-595`, nên vài chỗ khác máy bây giờ: menu khách nay để combo **dưới** món lẻ, sao đã chấm thì sáng, và
có thêm các câu nói ở KOL-6, KOL-9, QUAY-4, QUAY-6. Thanh giỏ trong hình nay là một nút tròn ở góc dưới bên phải (`T-613`), chạm vào là mở
ngăn **Xem lại**. Chữ trong bảng là chữ mới; hình khác chữ thì tin chữ.

Giờ, ngày và số đơn trên máy bạn sẽ khác. Bàn nào đang có khách từ kịch bản trước thì dùng bàn khác, số bàn không quan trọng.

## 4. Phiếu kiểm

Làm xong thì sửa ☐ thành ☑, hỏng thì ghi số bước vào cột cuối. Ít thời gian thì làm sáu kịch bản có dấu ★ trước. Kịch bản có
chữ *chưa có* là chỗ máy chưa làm được, thử để thấy tận mắt.

| Mã | Kịch bản | Đạt | Hỏng ở bước nào, thấy gì |
|---|---|:--:|---|
| [KTQ-1](01-khach-tai-quan.md#ktq-1) ★ | Đi ăn một mình | ☐ | |
| [KTQ-2](01-khach-tai-quan.md#ktq-2) ★ | Ba người một bàn | ☐ | |
| [KTQ-3](01-khach-tai-quan.md#ktq-3) ★ | Đang ăn thì gọi thêm | ☐ | |
| [KTQ-4](01-khach-tai-quan.md#ktq-4) | Vừa tính tiền thì khách gọi thêm | ☐ | |
| [KTQ-5](01-khach-tai-quan.md#ktq-5) | Quầy từ chối một lượt | ☐ | |
| [KTQ-6](01-khach-tai-quan.md#ktq-6) | Khách mới ngồi vào bàn chưa dọn | ☐ | |
| [KTQ-7](01-khach-tai-quan.md#ktq-7) | Khách phàn nàn | ☐ | |
| [KTQ-8](01-khach-tai-quan.md#ktq-8) | Quầy gọi hộ | ☐ | |
| [KTQ-9](01-khach-tai-quan.md#ktq-9) | Mất mạng lúc gửi món | ☐ | |
| [KTQ-10](01-khach-tai-quan.md#ktq-10) | Bỏ món, đổi bàn (*đổi bàn chưa có*) | ☐ | |
| [KOL-1](02-khach-online.md#kol-1) ★ | Giao tận nơi | ☐ | |
| [KOL-2](02-khach-online.md#kol-2) | Tự đến lấy | ☐ | |
| [KOL-3](02-khach-online.md#kol-3) | Khách đổi ý | ☐ | |
| [KOL-4](02-khach-online.md#kol-4) ★ | Huỷ khi bếp đã làm | ☐ | |
| [KOL-5](02-khach-online.md#kol-5) | Phàn nàn đơn online (*chưa có*) | ☐ | |
| [KOL-6](02-khach-online.md#kol-6) | Quên điền thông tin | ☐ | |
| [KOL-7](02-khach-online.md#kol-7) | Quán không nhìn thấy đơn | ☐ | |
| [KOL-8](02-khach-online.md#kol-8) | Đặt web rồi tới ngồi ăn (*chưa có*) | ☐ | |
| [KOL-9](02-khach-online.md#kol-9) | Đặt ngoài giờ bán | ☐ | |
| [QUAY-1](03-dung-quay.md#quay-1) | Nhận ca, quên nhận ca | ☐ | |
| [QUAY-2](03-dung-quay.md#quay-2) | Một bàn đủ năm bước | ☐ | |
| [QUAY-3](03-dung-quay.md#quay-3) | Giờ đông | ☐ | |
| [QUAY-4](03-dung-quay.md#quay-4) | Đem ra một phần | ☐ | |
| [QUAY-5](03-dung-quay.md#quay-5) | Trả nhiều cách, ghi nợ | ☐ | |
| [QUAY-6](03-dung-quay.md#quay-6) | Ba đơn web cùng tới | ☐ | |
| [QUAY-7](03-dung-quay.md#quay-7) | Máy quầy mất kết nối | ☐ | |
| [QUAY-8](03-dung-quay.md#quay-8) | Quầy mở trang chủ quán | ☐ | |
| [CHU-1](04-chu-quan.md#chu-1) | Xem đầu ngày | ☐ | |
| [CHU-2](04-chu-quan.md#chu-2) | Hết giò, ngừng bán | ☐ | |
| [CHU-3](04-chu-quan.md#chu-3) | Đổi giá lúc có khách | ☐ | |
| [CHU-4](04-chu-quan.md#chu-4) | Bán giúp, không nhận ca | ☐ | |
| [CHU-5](04-chu-quan.md#chu-5) | Giảm giá | ☐ | |
| [CHU-6](04-chu-quan.md#chu-6) | Ẩn ghi chú | ☐ | |
| [CHU-7](04-chu-quan.md#chu-7) | Ghi khoản chi | ☐ | |
| [CHU-8](04-chu-quan.md#chu-8) | Chấm công, giao việc, bài học | ☐ | |
| [CHU-9](04-chu-quan.md#chu-9) ★ | Đối chiếu tiền cuối ngày | ☐ | |
| [CHU-10](04-chu-quan.md#chu-10) | Bàn bỏ quên qua đêm | ☐ | |
| [CHU-11](04-chu-quan.md#chu-11) | Thêm món | ☐ | |
| [CHU-12](04-chu-quan.md#chu-12) | Đổi tiền nhân | ☐ | |
| [CHU-13](04-chu-quan.md#chu-13) | Lập, ẩn, sửa combo | ☐ | |

<a id="chua-lam-duoc"></a>
## 5. Chỗ máy chưa làm được

Tính tới 2027-01-01, khi chỉ dùng các trang dưới `/chu-quan/`. Gặp những chuyện này thì không phải bạn bấm sai.

| Chuyện ngoài đời | Máy hôm nay | Việc đang giữ |
|---|---|---|
| Bếp làm xong một đơn web | Phải ghi ở `/quay/san-xuat` | [T-597](../../../work/backlog.md#t-597) |
| Xem địa chỉ giao, ghi chú của khách | Phải mở `/quay` | [T-597](../../../work/backlog.md#t-597) |
| Nhập đơn khách gọi điện | Phải mở `/quay/dien-thoai` | [T-597](../../../work/backlog.md#t-597) |
| Khách đặt web tới ngồi ăn | Huỷ đơn, gọi hộ lại | [VDB-13](../../../work/backlog-vong-doi-ban.md#vdb-13), đưa đơn web vào bàn |
| Hai bàn ngồi chung | Không có nút | [VDB-17](../../../work/backlog-vong-doi-ban.md#vdb-17), ghép bàn |
| Khách đổi bàn | Không có nút | [VDB-18](../../../work/backlog-vong-doi-ban.md#vdb-18), đổi bàn |
| Khách bỏ về khi đã duyệt mà chưa món nào ra | Bỏ hết món được, nhưng bàn vẫn mở | [T-598](../../../work/backlog.md#t-598) |
| Hoàn tiền, khách trả nợ cũ, trả trước | Không có màn | [P4-08](../../../work/backlog_FE.md#p4-08), màn tiền của quầy |
| Đếm két, đối soát ngày | Trang Hôm nay chỉ sang Tổng kết, ở đó không có nút | [T-599](../../../work/backlog.md#t-599) |
| Khách online chấm sao, báo món hỏng | Chỉ còn cách gọi hotline | [T-600](../../../work/backlog.md#t-600) |

## 6. Lỗi đã thấy khi đi thử

Mười một lỗi thấy ngày 2026-12-30 đã sửa cùng ngày (`T-595`). Bảng dưới là lỗi thấy ngày 2027-01-01, chưa sửa. Thấy lỗi mới thì thêm một dòng.

| Thấy gì | Ở kịch bản | Việc đang giữ |
|---|---|---|
| Đang mất kết nối mà quay lại cửa sổ quầy thì cả trang Vận hành biến mất, có mạng lại cũng không tự về | QUAY-7 | [T-615](../../../work/backlog.md#t-615) |
| Quầy duyệt rồi bỏ hết món thì máy khách ghi *Quầy không nhận lượt gọi của bàn*, và bàn không đóng được | KTQ-10 | [T-598](../../../work/backlog.md#t-598) |
| `/dat-mon` báo lỗi trong trình duyệt mỗi lần mở; khách vẫn đặt được | KOL-1 | [T-614](../../../work/backlog.md#t-614) |

## 7. Thấy sai thì ghi lại

Ghi mã kịch bản, số bước, màn hiện gì và bạn chờ thấy gì, kèm ảnh chụp màn. Ví dụ: *KTQ-3 bước 6, màn ghi 25.000đ, tôi chờ
33.000đ*. Chừng ấy là đủ để tìm ra lỗi.
