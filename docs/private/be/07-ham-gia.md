# 07 — Hàm giá và bản chụp của đơn

## Giá là kết quả của một phép tính có đầu vào rõ ràng

Nguồn của phần này là [hàm giá](../../product/3-be/03-ham-gia.md), [gia](../../../be/internal/gia/) và các mã [I-009, I-010, I-013, I-034](../../../quality/invariants.md) cho bản chụp, tổ hợp lựa chọn, tính lại giá và giá combo. Việc đổi thành phần trong giờ bán được dẫn riêng tới [I-011](../../../quality/invariants.md). Bài không sao chép bảng giá hoặc diễn đạt lại các luật ấy. Mục tiêu là biết đường nào tính giá, dữ liệu nào được giữ và sửa ở đâu khi một ca tính sai.

Đầu vào không phải chuỗi tên món. Nó mô tả món hoặc combo, số lượng, lựa chọn và thành phần theo schema trong [OpenAPI](../../product/3-be/openapi.yaml). Đầu ra chứa chi tiết và số tiền bằng số nguyên. Hãy mở các kiểu `DongYeuCau`, `KetQua` và hàm `Tinh` trong [gia](../../../be/internal/gia/) trước khi đọc nhánh tính. Tên Go là kiểu dùng trong BE; hình JSON bên ngoài vẫn do hợp đồng sở hữu.

`Tinh` nhận context, đối tượng có khả năng query và danh sách dòng; tham số mốc thời gian tuỳ chọn cho phép dùng đường lịch sử. Đối tượng query có thể là transaction của cửa tạo đơn. Hàm đọc dữ liệu, kiểm lựa chọn, tính kết quả và trả lỗi; nó không tự chèn đơn. Sự tách này cho phép cùng cách tính phục vụ xem giá và chốt đơn, mà việc chốt vẫn do cửa có transaction quyết định.

## Ba đường chuẩn và những nơi dùng lại

Ba đường được mô tả trong [tài liệu hàm giá](../../product/3-be/03-ham-gia.md) là báo giá `POST /price-quotes`, dữ liệu `GET /menu`, và cửa `don/tao_luot_goi`. Đường xem giúp FE biết giá hiện tại; đường tạo đơn tính lại trong giao dịch để ghi kết quả của lần đặt. Không tin số tổng FE gửi như kết quả tính đã được BE xác nhận.

Đây không phải khẳng định chỉ có ba vị trí gọi trong toàn bộ cây code. Bản hiện tại còn dùng lại giá cho nhập bù, kiểm món yêu thích và công cụ của trợ lý. Tìm bằng lệnh sau và đọc ngữ cảnh từng chỗ:

```bash
rg -n 'gia\.Tinh|Tinh\(' be/internal/gia be/internal/don be/internal/hoadon be/internal/yeuthich be/internal/troly -g '*.go' -g '!**/sqlcgen/**'
```

[yeuthich](../../../be/internal/yeuthich/) kiểm nội dung bằng hàm giá nhưng không biến giá lúc lưu yêu thích thành cam kết cho lần đặt sau. [hoadon/nhap_bu.go](../../../be/internal/hoadon/nhap_bu.go) truyền mốc lịch sử. Những cách dùng này vẫn giữ một phần tính trung tâm, tránh viết lại phép cộng ở mỗi handler.

<!-- diagram: 16-duong-gia -->
```mermaid
flowchart LR
    Q["POST /price-quotes"] --> G["gia.Tinh"]
    M["GET /menu qua service giá"] --> G
    O["don/tao_luot_goi trong giao dịch"] --> G
    B["Nhập bù với mốc sold_at"] --> G
    F["Yêu thích kiểm nội dung"] --> G
    G --> D["Menu, lựa chọn và combo từ database"]
    G --> H["Đường lịch sử đọc record_revision khi có mốc"]
    G --> K["KetQua hoặc lỗi API"]
    K --> R["Báo giá cho người gọi"]
    K --> S["Cửa tạo đơn ghi bản chụp"]
    S --> L["order_line và các dòng thành phần, lựa chọn"]
```

Nguồn của các cạnh là [gia](../../../be/internal/gia/), [don](../../../be/internal/don/), [hoadon](../../../be/internal/hoadon/) và [yeuthich](../../../be/internal/yeuthich/). Nhánh nhận kết quả được chọn bởi bên gọi; yêu thích không ghi đơn chỉ vì dùng cùng hàm.

## Vì sao phải có bản chụp

Bản chụp là dữ liệu được giữ tại lúc thực hiện một công việc, để lần đọc sau không phụ thuộc hoàn toàn vào dữ liệu hiện tại. Trong đơn, lần từ `priced_at`, `unit_price_vnd`, `line_total_vnd` tới `order_line`, `order_line_component`, `order_line_option` ở [don/sql](../../../be/internal/don/sql/). Dữ liệu thành phần còn giúp phía sản xuất biết phải làm gì, không chỉ giúp màn hình hiện số tiền.

Nếu một màn hình cần số của đơn đã chốt, hãy lần query đọc đơn và các bản chụp đó. Không lấy giá menu hiện tại nhân số lượng rồi coi là tổng của đơn cũ. Cách kiểm điều này nằm ở [don_test.go](../../../be/internal/don/don_test.go) và các test giá trong [gia](../../../be/internal/gia/). Quy tắc cụ thể thuộc các invariant được dẫn ở đầu bài.

Đường lịch sử không phải đặt đồng hồ máy về quá khứ. [gia_tai_moc_test.go](../../../be/internal/don/gia_tai_moc_test.go) kiểm đường dùng mốc; phần query giá lịch sử lần `record_revision` và `before_image` để tái dựng dữ liệu cần thiết. Khi thêm một yếu tố ảnh hưởng giá, phải xét cả giá hiện tại, bản chụp khi đặt và đường mốc lịch sử. Chỉ sửa một nhánh báo giá có thể bỏ sót hai đường còn lại.

## Bảng ca kiểm để đọc trước khi sửa

Bảng này trỏ tới nguồn ca kiểm, không chép giá quán. Nếu tự ghi số tiền trong bài làm, ghi rõ đó là **số giả định** và đừng dùng nó thay fixture được sinh từ owner.

| Điều muốn kiểm | Nguồn để lần | Điều cần quan sát |
| --- | --- | --- |
| Món và lựa chọn hợp lệ | [gia_test.go](../../../be/internal/gia/gia_test.go) | Chi tiết đầu ra, tổng và lựa chọn đã giải thích được |
| Thiếu, sai hoặc ẩn lựa chọn | [gia_test.go](../../../be/internal/gia/gia_test.go) | Mã lỗi cụ thể, không âm thầm đoán lựa chọn |
| Combo và phân bổ thành phần | [combo_test.go](../../../be/internal/gia/combo_test.go) | Dòng combo và thành phần được tính cùng một đường |
| Đặt xong rồi dữ liệu menu đổi | [don_test.go](../../../be/internal/don/don_test.go) | Lần đọc đơn dùng bản chụp đã lưu |
| Tính tại một mốc lịch sử | [gia_tai_moc_test.go](../../../be/internal/don/gia_tai_moc_test.go) | Giá theo mốc và ảnh trước lần sửa |
| Ghi đơn combo | [combo_test.go](../../../be/internal/don/combo_test.go) | Bản chụp thành phần đi cùng lần tạo đơn |

Lệnh `perl db/seed/seed.pl --price-cases-tsv` là một nguồn ca giá từ owner tại lúc chạy; xem [seed.pl](../../../db/seed/seed.pl). Không chép output của nó vào tài liệu học làm bảng giá thứ hai. Khi đọc lỗi như `menu_item_not_found`, `menu_option_hidden`, `option_combination_invalid` hoặc `combo_portions_mismatch`, tra trạng thái HTTP ở [OpenAPI](../../product/3-be/openapi.yaml) và nơi tạo lỗi trong [gia](../../../be/internal/gia/).

## Tự kiểm

1. Báo giá thành công có đồng nghĩa đơn đã được ghi chưa?
2. Vì sao cửa tạo đơn truyền transaction vào hàm tính thay vì dùng một kết quả cũ ở FE?
3. Một món yêu thích có giữ giá để đặt tháng sau không? Lần SQL lưu của gói ấy.
4. Thêm yếu tố ảnh hưởng giá cần đọc những test nào ngoài test báo giá?
