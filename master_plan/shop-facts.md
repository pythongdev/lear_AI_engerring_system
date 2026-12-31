# Bánh cuốn Bà Thanh Cao Bằng — dữ kiện quán

> **Đây là nhà duy nhất của mọi dữ kiện về quán** — phạm vi bán, kênh bán, bảng giá, phụ thu,
> thành phần suất bán, luồng vận hành, quy tắc nghiệp vụ. Chỗ nào khác trong dự án nói khác file
> này ⇒ **file này thắng**, chỗ kia là bug phải sửa ngay. Không có bản chép thứ hai của bất kỳ
> con số nào; đổi giá thì sửa đúng một chỗ, là đây.
>
> **File này tự đứng một mình.** Ai chưa từng biết quán, đọc hết file này là nắm được: quán bán
> gì, bán cho ai qua đường nào, giá bao nhiêu, bếp làm ra cái gì, và tiền đi đường nào từ lúc
> khách gọi tới lúc bàn trống — không cần mở thêm tài liệu nào khác để hiểu một dữ kiện quán. File
> này có thể trích dẫn nơi khác (câu hỏi mở, quyết định, một lần sửa trong quá khứ) để chỉ đường,
> nhưng không dữ kiện quán nào ở đây phụ thuộc vào việc mở file khác mới hiểu đúng.
>
> **Hai mảng, hai chỗ.** §1–§7 là mảng **bán hàng**; **§8 là mảng quản trị (admin)** — nguyên liệu,
> con người, tài chính. Đọc số mục là biết mình đang ở mảng nào, và dữ kiện admin mới **chỉ** được
> viết vào §8.

---

## 1. Quán

| Mục | Giá trị |
|---|---|
| Tên | Bánh cuốn Bà Thanh Cao Bằng |
| Hotline | `0382688666` |
| Giờ bán | **06:00 – 11:00**, tất cả các ngày trừ **Tết âm lịch** — ngày nghỉ Tết chủ quán báo mỗi năm (2026-10-19, T-205) |
| Wifi cho khách | Tên `banhcuonbathanh5g` · mật khẩu `0282688666` — hiện cho khách ở trang gọi món (2026-12-09, chủ repo) |
| Gọi ship · Zalo | Gọi ship qua hotline `0382688666`; khách liên hệ qua **Zalo cùng số `0382688666`** (2026-12-09, chủ repo — số Zalo chọn trong câu hỏi có sẵn phương án cùng ngày) |
| Giờ nhận ship | **Trước 07:00 và sau 09:00** (2026-12-09, chủ repo: *"nhận ship trước 7h và sau 9h"*). Đơn giao đặt trên web từ 07:00 đến 09:00 **vẫn nhận, báo khách giao sau 09:00** (2026-12-09, chủ repo chọn *"Vẫn nhận, báo giao sau 9h"*, đóng U-131). *Suy ra, chưa xác nhận:* trong giờ bán 06:00–11:00 nghĩa là hai khung 06:00–07:00 và 09:00–11:00, khớp với lời *"đi ship lúc quán vắng"* ở §3 |
| Địa chỉ | **Số 14B6, ngõ 332 Hoàng Công Chất, Phú Diễn, Bắc Từ Liêm, Hà Nội** (2026-10-19, T-205) |
| Múi giờ | `Asia/Ho_Chi_Minh` |
| Số bàn | **15** |
| Thanh toán | Tiền mặt tại quầy · Chuyển khoản **VietQR tĩnh** |
| Báo đơn web mới về quầy | **Sự kiện SSE của màn quầy** — thay Telegram từ 2026-10-14 (chủ quán, đóng U-080; **ADR-104**) |
| Hạ tầng vận hành | **Một VPS** duy nhất chạy toàn bộ hệ thống |

**Hai dòng "Báo đơn web mới" và "Hạ tầng vận hành" chốt 2026-09-07 (chủ repo).** Đây là chỗ đặt
tên cho hai phụ thuộc mà `docs/product/1-system-design/01-ranh-gioi-he-thong.md` gọi là **PT-5**
(*đường báo đơn web về quầy*) và **PT-2** (*nơi hệ thống chạy*) — bảng đó ghi **cái quán dựa vào**
chứ không ghi **tên của thứ đảm nhiệm nó**, và `work/findings.md` **F-027** (2026-09-04) từng đo
được rằng hai cái tên ấy trước đó chỉ sống ở `master_plan/prompt-fullstack.md`, một bản xuất khẩu
tự khai **không sở hữu sự thật nào** (`docs/decisions.md` ADR-035). Ghi ở đây là **owner thật** cho
hai cái tên, đúng đường đã chọn ở F-027: pha 1 giữ nguyên cách viết trừu tượng, tên cụ thể sống ở
`shop-facts.md` — xem `docs/decisions.md` **ADR-041**. **Chưa chốt**: nhà cung cấp và cấu hình VPS cụ thể — việc của
pha 5 (Deploy, `work/backlog.md` **T-109**), không phải một dữ kiện quán (ADR-035); pha 3 đóng mà không quyết vế này
(2026-10-19, T-206, **F-070**). Token/cấu hình bot Telegram **không còn cần** từ 2026-10-14 — đường báo đơn đã là SSE (U-080).

**Sửa 2026-10-14 — đường báo đơn web đổi từ Telegram sang SSE** (chủ quán, đóng `U-080`; nguyên văn
*"sse event"*). Đơn web mới báo về quầy bằng sự kiện SSE của màn quầy. *Cách đọc của phiên:* bot Telegram không còn
là đường báo đơn, nên vế *token/cấu hình bot Telegram* ở trên hết việc; lời không nói màn quầy có phát tiếng hay không
(PT-5 đòi quầy biết đơn mới *mà không phải ngồi canh màn hình*) — xem `docs/decisions.md` **ADR-104**.

**VietQR tĩnh nghĩa là mã cố định** — không phải mã sinh riêng cho từng hoá đơn. Hệ quả: hệ thống
**không tự biết tiền đã về tài khoản**; người ở quầy phải tự nhìn báo có rồi bấm xác nhận đã nhận
tiền. Số tài khoản do chủ quán nhập sau trong phần quản trị, không phải thứ cần biết trước để bắt
đầu làm.

**Số bàn đổi từ 11 lên 15 ngày 2026-09-06** — chủ quán mua thêm bàn, nguyên văn: *"hôm nay tôi mua
thêm bàn, hãy để 15 bàn"* (trả lời một phần của `U-040`, `docs/product/99-unknowns.md`). Con số
**11** đứng từ 2026-08-30 tới 2026-09-06; **15** là con số hiện hành — mọi chỗ trong repo còn nói
*"11 bàn"* là pointer cũ, cần sửa theo (`CLAUDE.md` §7.2: theo dấu con trỏ sau khi đổi một dữ kiện).
Mười một bàn ban đầu mỗi bàn **4 chỗ ngồi**, và **đã đánh số sẵn**; **bốn bàn mới cũng 4 chỗ mỗi
bàn** — chủ quán chốt **2026-09-08**, nguyên văn: *"thêm 4 bàn mới mỗi bàn 4 chỗ"* (trả lời vế thứ
nhất của `U-042`) ⇒ **cả mười lăm bàn đều 4 chỗ/bàn**. **Bốn bàn mới đánh số NỐI TIẾP: 12 · 13 ·
14 · 15** — chủ quán chốt **2026-09-16**, nguyên văn: *"trả lời nối tiếp 12–15"* (trả lời vế cuối
của `U-042`, câu ấy nay **đóng**) ⇒ mười lăm bàn mang tên **1…15**, không khu riêng, không cách gọi
nào khác. Không lời nào nói bàn có **tên** ngoài số, cũng không lời nào gắn thứ tự số với chỗ ngồi
trong quán — đừng đọc thêm (`CLAUDE.md` §3.5). Chi tiết ở §6.25.

## 2. Năm kênh bán — đúng năm, không có kênh thứ sáu

| Kênh | Ai bấm | Gắn số bàn | Ghi chú |
|---|---|---|---|
| `delivery` | khách, trên web | không | phí ship **0đ**, không có đơn tối thiểu |
| `pickup` | khách, trên web | không | có giờ hẹn lấy |
| `qr_table` | khách quét QR tại bàn | **có** | gộp vào phiên bàn |
| `staff_pos` | nhân viên đặt hộ **tại quán** | **có** | gộp vào phiên bàn |
| `phone_preorder` | nhân viên nhận **điện thoại** | **không** | đơn đặt trước, không thuộc phiên bàn nào |

Ba hệ quả nghiệp vụ, đây mới là phần quan trọng của bảng trên:

1. **Chỉ hai kênh gắn bàn** — `qr_table` và `staff_pos`. Hai kênh này **gộp vào một phiên bàn và
   tính tiền một lần**. Khách ngồi bàn 5 gọi ba lượt bằng bất kỳ tổ hợp nào của hai kênh này thì
   vẫn là **một hoá đơn**.
2. **Ba kênh không gắn bàn** — `delivery`, `pickup`, `phone_preorder`. Mỗi đơn là **một đơn vị
   thanh toán độc lập**, không gộp với gì cả. `delivery` phí ship **0đ** và không có đơn tối
   thiểu; `pickup` **có giờ hẹn lấy**.
3. **`phone_preorder` là kênh riêng, không gắn bàn** (chủ quán chốt 2026-08-29). Khách gọi
   `0382688666`, nhân viên nghe rồi nhập hộ vào hệ thống. Trước ngày 29/08 đơn hotline từng được
   ghi là đi bằng `staff_pos`; cách ghi đó **sai** và đã bị gỡ, vì `staff_pos` luôn gắn một số
   bàn, mà khách gọi điện thì chưa ngồi bàn nào.

**Đơn hotline mà khách tới ăn tại quán thì HUỶ, không chuyển thành phiên bàn** (chủ quán chốt
2026-08-30). Khách đã đặt trước qua điện thoại nhưng rồi tới quán ngồi ăn ⇒ **huỷ đơn đặt trước**,
khách quét QR tại bàn và gọi lại bằng `qr_table` như mọi khách ngồi bàn khác. Không có đường nối
một đơn `phone_preorder` vào một phiên bàn — điều đó giữ nguyên luật "mỗi đơn không gắn bàn là một
đơn vị thanh toán độc lập" ở trên. **Huỷ như vậy sinh việc hoàn tiền hay không là tuỳ đơn đã trả
tiền chưa** (§6.3, chủ quán chốt 2026-08-30): đơn **chưa** trả — đường mặc định — thì huỷ xong là
hết, không có tiền nào phải trả lại; đơn khách **đã chọn trả trước** thì huỷ **có** sinh việc hoàn
tiền, xử theo §6.4 (quầy quyết từng ca, ghi vết).

**Từ 2026-12-30 (`VDB-13`) quầy bấm một nút, khách không phải gọi lại:** máy huỷ đơn đặt trước và chép đúng các món ấy thành một lượt gọi mới ở bàn, cho cả ba kênh không gắn bàn. Luật trên không đổi: đơn cũ vẫn
bị huỷ, không nối vào phiên. **Món chuyển vào bàn tính theo giá lúc khách đặt**, kể cả khi quán đã đổi giá; món gọi thêm sau đó theo giá mới (chủ repo chọn trong câu hỏi có sẵn phương án 2026-12-30: *"Giá lúc đặt"*;
chưa có xác nhận lời đến từ chủ quán). Khách đã trả trước thì quầy trả lại tiền rồi mới chuyển, vì ăn tại bàn không có trả trước (§6.3). Cơ chế: **ADR-192**.

**Định danh khách:** hai kênh gắn bàn là **ẩn danh theo bàn** — quán chỉ cần biết "bàn 5", không
cần biết tên ai. Ba kênh còn lại phải có thông tin để gọi lại được — danh sách trường tối thiểu ở
§6.5.

## 3. Năm trạm làm việc

| Trạm | Làm gì |
|---|---|
| `quay` — quầy | Nhận và xác nhận đơn, đặt hộ, thu tiền, đóng phiên |
| `trang_banh` — tráng bánh | Tráng bánh, làm trứng |
| `gap_banh` — gấp bánh | Gấp bánh, xếp đĩa, cắt giò |
| `canh` — lấy canh | Nước chấm, canh |
| `don_ban` — dọn bàn | Dọn bàn sau khi phiên đã đóng |

**Ai làm trạm nào — chủ quán chốt 2026-08-30.** Năm trạm trên là năm loại việc, nhưng chỉ chia
thành **bốn vai người**:

| Vai | Gồm trạm | Ghi chú |
|---|---|---|
| Người đứng quầy | `quay` | trạm riêng, một người |
| Người tráng bánh | `trang_banh` | trạm riêng, một người |
| Người gấp bánh | `gap_banh` | trạm riêng, một người |
| Người canh & dọn | `canh` + `don_ban` | **một người làm cả hai trạm** |

Ba trạm đầu là **trạm riêng** — không kiêm sang trạm khác. `canh` và `don_ban` **chung một người**;
đây là hai loại việc khác nhau nhưng cùng một đôi tay, nên khi bếp đông thì hai việc này tranh nhau
người, còn ba trạm kia thì không.

Chủ quán (`owner`) là một vai riêng, **ngoài** năm trạm trên — nhưng **thỉnh thoảng chủ quán đứng
quầy** (chốt 2026-08-30), tức làm đúng việc của trạm `quay`. Chủ quán đứng quầy vẫn là chủ quán;
vai quản trị không mất đi.

**Người ĐI GIAO là MỘT TRONG BỐN VAI trên, không phải người thứ năm — và ai đi là do POS chỉ định
từng lần** (chủ quán chốt **2026-09-08**, trả lời `U-049`). Nguyên văn: *"1 trong bốn vai trên có
thể là bất cứ ai pos sẽ chỉ định."*

- **Con số người của quán đóng lại ở đây: bốn vai, cộng chủ quán ngoài năm trạm.** Việc đi giao
  **không** thêm một dòng nào vào bảng ca hay bảng lương.
- ***Đi giao* không phải trạm thứ sáu, cũng không phải một vai thứ năm.** Nó là **việc rời quán
  giao cho một vai đang có mặt**, từng lần một — nên §3 vẫn là năm trạm, bốn vai, không sửa bảng.
- **Ai đi thì không có luật cứng — POS quyết từng lần.** Đúng hình dạng đã gặp nhiều lần ở quán
  này: *"máy không gom, người gom"* và *POS chọn bàn nhận phần đã làm xong* (§5.4), *POS quyết thứ
  tự phục vụ* (§6.24), *POS quyết đường lùi* (§5.4). ⇒ Theo §6.10, chỗ nào người quyết từng ca thay
  cho luật cứng, chỗ đó phải **để lại vết**.
- **Lúc một vai rời quán đi giao, NGƯỜI ĐỨNG QUẦY (`quay`, POS) gánh trạm của người ấy — và khoảng
  trống ấy KHÔNG là *thiếu người*** (chủ quán chốt **2026-09-15**, trả lời `U-050`). Nguyên văn:
  *"pos gánh, không thiếu người vì đi ship luc quán vắng."*
  - ⇒ **Ba trạm riêng có một ngoại lệ, và chỉ một:** trong lúc có người đi giao, `quay` **kiêm**
    trạm bị bỏ trống tới lúc người kia về. Ngoài lúc ấy, câu *"ba trạm đầu không kiêm sang trạm
    khác"* ở trên vẫn đúng nguyên chữ. Quán **không** dừng trạm nào, và chủ quán **không** phải đứng
    vào.
  - ⇒ **Khoảng trống do đi giao không tính vào số 7 của §8.6** (*đang thiếu người hay không*).
    **Bổ sung chủ quán 2026-09-27 (U-060, T-099):** “chỉ khi nào quán vằng
    thì mới đi ship 1 người đi ship sô người conf lại vẫn để để phục vụ.”
    Chuẩn hoá: **chỉ khi quán vắng mới cho một người đi giao; số người còn
    lại vẫn đủ phục vụ**. Đây là điều kiện vận hành chủ quán xác nhận;
    chưa có ngưỡng máy tự đo đông/vắng hay luật tự chặn chuyến giao.
  - ⇒ **NGƯỜI ĐỨNG QUẦY KHÔNG BAO GIỜ ĐI GIAO — chủ quán chốt 2026-09-16, trả lời `U-052`.**
    Nguyên văn: *"người đứng quầy khônng đi giao"*. Câu này **hẹp** chữ *"bất cứ ai"* ngay trên lại
    còn **BA vai**: `trang_banh` · `gap_banh` · `canh`+`don_ban`. ⇒ trạm `quay` **không bao giờ** là
    trạm bị bỏ trống vì đi giao, nên lời *"pos gánh"* luôn có người để gánh — ca `U-052` hỏi (chính
    người đứng quầy đi giao) **không tồn tại**. Lời này **không** đụng tới chủ quán: chủ quán vẫn
    *thỉnh thoảng đứng quầy* như đã chốt 2026-08-30, và không lời nào nói chủ quán có đi giao hay
    không — đừng đọc thành luật (`work/findings.md` **F-004**).
- **Nguồn tên người thao tác ngoài quầy đã có lời** — U-057, lời bổ sung của
  chủ quán ghi nhận 2026-09-27: POS khai tên, người giao thực hiện thao tác.
  Luật đầy đủ ở **§8.8**; §6.7 giữ thao tác của người giao tại chỗ khách.
  **E51** (*người đi giao nộp tiền về*) đã nhận 2026-09-25 tại **§8.10**;
  cách theo dõi còn cần làm rõ tại `work/backlog_done/admin-questions.md` §3.

## 4. Menu, giá và tuỳ chọn

### 4.1 Công thức

```
giá món = base_price (giá CHAY) + phụ thu nhân + phụ thu lượng nhân
```

### 4.2 Bảng giá THÀNH PHẦN

Đây là giá của **từng thành phần**, không phải giá một suất bán. Giá một suất = **tổng giá các
thành phần** của suất đó theo §4.5.

| Danh mục | Thành phần | Chay | Thịt thường | Thịt nhiều |
|---|---|---|---|---|
| Bánh cuốn | 1 cái bánh cuốn | 3.000 | 4.000 | 5.000 |
| Bánh cuốn | 1 quả trứng chín / tái / vàng | 8.000 | 9.000 | 10.000 |
| Ăn kèm | 1 chiếc giò | **9.000** | **9.000** | **9.000** |
| Ăn kèm | **1 bát canh bánh cuốn** | **0** | **0** | **0** |

Giò **không nhận nhân** nên một giá cho cả ba cột.

**Bát canh là 0đ, và con số 0 ấy là một lời chốt chứ không phải chỗ trống** — chủ quán 2026-09-08:
*"canh bánh cuốn bưng kèm sẵn không tính tiền nhưng cần có trong menu để khách chọn"*. Nó đứng
trong bảng này vì luật 1 §4.6 đòi mọi thứ bếp làm ra phải có một giá để cộng; 0 cộng vào không đổi
tổng, nhưng thiếu hàng này thì bát canh thứ hai của khách không có chỗ nào ghi. Canh **không nhận
nhân** — chủ quán không nói gì về nhân cho canh, và không lời nào cho phép suy ra một mức phụ thu
(`work/findings.md` **F-004**).

⚠️ **Chữ *"bưng kèm sẵn"* trong câu trên chỉ có nghĩa KHÔNG TÍNH TIỀN, không có nghĩa bếp tự động
bưng ra.** Cùng ngày **2026-09-08**, lượt sau, chủ quán nói thẳng: *"mỗi suất bếp sẽ không bưng
kèm theo canh. bếp bưng canh như nào dựa vào lựa chọn thực tế của khách"* (đóng `U-048`). Đây là
**lời chốt phủ một cách đọc**, không phải suy luận của người viết: vế *không tính tiền* đứng
nguyên (nên ô 0đ ở bảng trên không đổi một chữ), còn vế *tự động bưng* thì bị chính chủ quán bỏ.
⇒ **không suất nào ở §4.5 mang sẵn một bát canh**, và số bát bếp bưng đúng bằng con số khách chọn
trên dòng *canh bánh cuốn* — xem §4.5 và §5.3.

### 4.3 Giá một SUẤT BÁN — tính từ bảng §4.2

| Suất bán | Cách tính | Chay | Thịt thường | Thịt nhiều |
|---|---|---|---|---|
| Suất bánh cuốn | 1 bánh | 3.000 | 4.000 | 5.000 |
| **Suất giò** | 1 giò + 4 bánh | **21.000** | **25.000** | **29.000** |
| Combo "Đầy đủ" trứng chín / tái / vàng | 3 bánh + 1 trứng + 1 giò | 26.000 | **30.000** | 34.000 |
| **Suất trứng** chín / tái / vàng | 1 trứng + 4 bánh | **20.000** | **25.000** | **30.000** |
| **Giò bán rời** | 1 giò | **9.000** | **9.000** | **9.000** |
| **Bánh trứng bán rời** chín / tái / vàng | 1 trứng | **8.000** | **9.000** | **10.000** |
| **Canh bánh cuốn** | 1 bát canh | **0** | **0** | **0** |

**Suất giò, chủ quán chốt 2026-08-29:** *"1 cái giò là 9.000, tính thêm tiền số lượng bánh là ra
số tiền của suất"* ⇒ 9.000 + 4 × giá bánh theo nhân đã chọn.

**Suất trứng, chủ quán chốt 2026-08-30:** gồm 1 quả trứng + 4 cái bánh cuốn, **cộng gộp tiền
thành phần** như suất giò, bánh tính theo mức nhân đã chọn ⇒ giá trứng + 4 × giá bánh.
**Quả trứng cũng lên giá theo mức nhân đã chọn** (chủ quán xác nhận 2026-08-30, trả lời thẳng câu
hỏi *"suất trứng nhân thường là 25.000 hay 24.000"* ⇒ **25.000**). Nên phụ thu suất trứng là **×5**,
không phải ×4 — xem §4.6 luật 5. Đây **không còn là suy luận**.
**Giò bán rời và canh bánh cuốn, chủ quán chốt 2026-09-08** (trả lời `U-047` và `U-046`): cả hai là
**dòng menu thật**, khách gọi bao nhiêu cũng được, và con số khách gọi là **số lượng món bán rời**
— **không** phải số giò hay số bánh bên trong một suất. Số thành phần **trong** một suất là **hằng
số**, chủ quán nói thẳng: *"số bánh / số giò TRONG MỘT SUẤT là không đổi"* ⇒ *suất giò* vẫn đúng 4
bánh, *suất trứng* vẫn đúng 4 bánh, *combo* vẫn đúng 3 bánh, và §4.5 · §4.6 · §4.8 không đổi một
chữ nào vì lời chốt này.

**Giá giò bán rời — chủ repo chốt 2026-10-23 trong hội thoại** (T-242, đóng **S-9**): chọn phương án
*"9.000, không chọn nhân"* ⇒ ba ô của dòng ấy đúng là 9.000, suy ra 2026-09-08 từ luật 1 §4.6 đúng.

**Bánh trứng bán rời — chủ repo chốt 2026-10-23 trong hội thoại** (T-242): khách gọi riêng **một quả
trứng** chín, tái hoặc vàng, không kèm bánh. Chủ repo chọn hai phương án Claude đưa sẵn: *"thêm món
bán lẻ mới"* và *"3 món, giá như thành phần"* ⇒ **ba dòng menu**, mỗi loại trứng một dòng, giá đúng
giá thành phần §4.2 theo nhân khách chọn (quả trứng nhận nhân — §4.5). Tên *bánh trứng* là chữ chủ
repo dùng, cùng nghĩa với lời 2026-10-18 (§8.6: *bánh trứng* = quả trứng chín · tái · vàng). Cùng
lượt, chủ repo nói *"đầy đủ bao gồm 1 trứng, 1 giò và 3 bánh với 1 canh"*; hỏi lại thì chủ repo chọn
**giữ luật cũ** — combo "Đầy đủ" **không** kèm sẵn bát canh (`U-048`, §4.5), canh khách chọn riêng.

Bát canh **không** có ô ⚠: chủ quán nói thẳng *"không tính tiền"*. **Từ 2026-10-23 bảng giá không
còn ô ⚠ nào.**

### 4.4 Nhóm tuỳ chọn và phụ thu

| Nhóm tuỳ chọn | Lựa chọn | Món lẻ | Combo |
|---|---|---|---|
| **Nhân** (bắt buộc chọn 1) | Chay / Thịt / Thịt + mộc nhĩ / Mộc nhĩ | 0 / +1.000 / +1.000 / +1.000 | 0 / +4.000 / +4.000 / +4.000 |
| **Lượng nhân** (chỉ hiện khi nhân ≠ Chay) | Thường / Nhiều nhân | 0 / +1.000 | 0 / +4.000 |
| **Rau** (chỉ cho canh bánh cuốn, bắt buộc chọn 1) | Không rau / Ít rau / Nhiều rau | 0 / 0 / 0 | — |

Loại nhân (thịt, thịt + mộc nhĩ, mộc nhĩ) **không đổi giá**.

**Lựa chọn *Mộc nhĩ* và chế độ *Hỗn hợp* khi khách gọi combo — chủ repo chốt 2026-10-29 (T-271).**
*Mộc nhĩ* là **loại nhân riêng**, mỗi bánh có đúng nhân mộc nhĩ, phân biệt với *Thịt + mộc nhĩ* ở
cùng dòng (hai nguyên liệu cùng gói trong một cái bánh). Phụ thu *Mộc nhĩ* **bằng đúng *Thịt*** —
ô *Món lẻ* +1.000, ô *Combo* +4.000 — nên §4.6 luật 4 giữ hình, loại nhân không đổi giá. Nhóm
*Lượng nhân* vẫn gắn vì nó khác *Chay* (§4.6 luật 3).

**Chế độ *Hỗn hợp* ở trang gọi combo** là một lối tắt trên giao diện khách: khi combo có **N phần
nhận nhân** cộng dồn từ cả suất bánh cuốn con **và** suất bánh trứng con của combo
(`menu_combo_item.quantity` của mọi suất có nhóm *Nhân*; giò không nhận nhân thì không đếm) và
khách bấm *Hỗn hợp*, giao diện chia **ceil(N/2)** phần chọn *Thịt* và **floor(N/2)** phần chọn
*Mộc nhĩ* (3 ⇒ 2 thịt + 1 mộc nhĩ, 4 ⇒ 2+2 — chủ repo nói thẳng hai ví dụ này cho combo ba suất
bánh cuốn 2026-10-29; cùng ngày, chốt lại *"coi bánh trứng như bánh cuốn cũng dc"* ⇒ bánh trứng
đếm như một phần, đóng `U-110`). Mỗi suất con gửi đơn **vẫn là một dòng con độc lập** với lựa chọn
Nhân riêng (ADR-129, ADR-117 điểm 2): hàm giá cộng mỗi suất một lần
(`menu_combo_item_option_surcharge.surcharge_vnd` × số suất), **không cần cộng thêm chỗ nào mới**
(`I-034`). Giao diện giữ Thịt ở các vị trí đầu (phần Thịt nhiều hơn 1 khi N lẻ); sau khi đã rải hết
quota Thịt thì các phần còn lại, kể cả bánh trứng, chọn Mộc nhĩ. **Chia theo mỗi combo trước khi
nhân với số combo** (`quantity` của dòng combo): tăng lên k combo ⇒ k × (ceil(N/2) Thịt +
floor(N/2) Mộc nhĩ), không gom N × k rồi mới chia. Chủ repo chốt 2026-10-29 (T-271) **cho hiện
*Mộc nhĩ* cả ở trang gọi món lẻ** (đóng `U-109`): nhóm *Nhân* dùng chung giữa bán lẻ và combo nên
mỗi món nhận nhân (bánh cuốn, suất trứng, bánh trứng rời, bánh trong suất giò) đều có đủ bốn lựa
chọn.

**Nhóm Rau — chủ repo chốt 2026-10-26 trong hội thoại** (T-255), nguyên văn: *"canh bánh cuốn gồm có
lựa chọn sau không rau, ít rau và nhiều rau"*; cùng lượt, chủ repo chọn: **cả ba lựa chọn 0đ**, **mặc
định *ít rau*** (§4.6 luật 8), và nhóm **chỉ áp cho canh bánh cuốn** — không món lẻ nào khác, không
suất con nào của combo mang nhóm này. Canh không có phần nhận nhân, nên luật *phụ thu ×số phần nhận
nhân* dưới đây không đụng tới nhóm Rau; cột *Combo* để trống vì canh không nằm trong combo nào (§4.5).
**Suy luận của người viết, chưa phải lời chốt:** lựa chọn rau là lời dặn cho trạm `canh` (§5.3) giống
lựa chọn nhân là lời dặn cho trạm bánh — chủ repo chưa nói phiếu trạm phải in nó ra.

Hai cột "Món lẻ" và "Combo" ở trên chỉ là hai trường hợp hay gặp của **cùng một luật**: phụ thu là
**+1.000 cho MỖI phần nhận nhân**.

| Suất bán | Số phần nhận nhân | Phụ thu mỗi bậc |
|---|---|---|
| Suất bánh cuốn | 1 (cái bánh) | +1.000 (**×1**) |
| Suất giò | 4 (bốn cái bánh; giò không nhận nhân) | +4.000 (**×4**) |
| Combo "Đầy đủ" | 4 (ba cái bánh + quả trứng) | +4.000 (**×4**) |
| Suất trứng | 5 (bốn cái bánh + quả trứng) | +5.000 (**×5**) |
| Bánh trứng bán rời | 1 (quả trứng) | +1.000 (**×1**) |

### 4.5 Thành phần một suất bán — chủ quán chốt 2026-08-19

Đây là thứ **bếp làm ra**, khác với thứ khách trả tiền. **Bảy dòng ở bảng dưới tính tới 2026-10-23** (đếm
bảng, đừng tin câu này — `work/findings.md` **F-003**), và **bốn** trong bảy dòng ấy bếp làm ra
**nhiều thứ hơn tên món**:

| Suất bán | Bếp làm ra | Phần **nhận** tuỳ chọn nhân |
|---|---|---|
| Suất **bánh cuốn** | 1 cái bánh cuốn | cái bánh đó |
| Suất **trứng** (chín / tái / vàng) | **1 quả trứng + 4 cái bánh cuốn** | 4 cái bánh **và** quả trứng |
| Suất **giò** | **1 chiếc giò + 4 cái bánh cuốn** | 4 cái bánh (giò **không** nhận nhân) |
| **Combo "Đầy đủ"** | **3 cái bánh cuốn + 1 quả trứng + 1 chiếc giò** | 3 cái bánh **và** quả trứng |
| **Giò bán rời** | 1 chiếc giò | **không phần nào** — giò không nhận nhân (§4.6 luật 6) |
| **Bánh trứng bán rời** (chín / tái / vàng) | 1 quả trứng | quả trứng đó (thêm 2026-10-23, §4.3) |
| **Canh bánh cuốn** | 1 bát canh | **không phần nào** |

Khách gọi "1 suất trứng" thì bếp làm **5 thứ**, không phải 1. Đây là chỗ hay bị làm thiếu nhất.

**Hai dòng cuối vào bảng ngày 2026-09-08 (`U-046` · `U-047`) là THÊM DÒNG MENU, không đổi cấu tạo
của suất nào đang có** — bốn hàng trên đứng nguyên từng chữ, và con số 3 · 4 bánh trong đó là hằng
số chủ quán vừa xác nhận thẳng (§4.3). Vì thế lời chốt này **không** rơi vào luật *"đổi thành phần
thì chờ hết buổi bán"* ở đoạn dưới: nó không đổi thành phần nào.

**Bát canh là dòng menu duy nhất bếp làm ra mà khách KHÔNG trả tiền, và nó vẫn là việc thật của
trạm `canh`** (§3). Chủ quán 2026-09-08: *"đôi khi 1 suất đầy đủ khách muốn có 2 bát canh, 1 bát
cho con và 1 bát cho mẹ"* ⇒ số bát canh **không** suy ra được từ số suất, nên §5.3 hết đọc được
việc trạm `canh` như một việc cấp đơn không có số lượng.

**Không suất nào kèm sẵn một bát canh — chủ quán chốt 2026-09-08** (đóng `U-048`), nguyên văn:
*"mỗi suất bếp sẽ không bưng kèm theo canh. bếp bưng canh như nào dựa vào lựa chọn thực tế của
khách"*. Hai điều luật ấy chốt, và cả hai đều đọc thẳng ra từ câu trên:

1. **Phần kèm sẵn là KHÔNG bát nào.** Bốn hàng suất của bảng ngay trên **không** mọc thêm một
   thành phần *bát canh* nào; cột *Bếp làm ra* của chúng đứng nguyên từng chữ.
2. **Con số khách chọn trên dòng *canh bánh cuốn* là TỔNG số bát bếp bưng**, vì không còn phần nền
   nào để cộng thêm vào. Khách gọi 1 suất đầy đủ + *canh ×2* ⇒ bếp múc **đúng 2** bát. Không chọn
   dòng canh ⇒ **0 bát**, và đơn ấy không có việc *canh* nào xuống bếp (việc **nước chấm** thì vẫn
   có, mọi đơn đều có — §5.3).

⇒ trạm `canh` **đọc con số trên dòng đơn**, không nhân từ số suất và không cộng thêm gì. Chữ
*"bưng kèm sẵn"* của lời chốt `U-046` cùng ngày vì thế chỉ còn nghĩa **không tính tiền** (§4.2).

Một dòng đơn chọn **một** loại nhân + **một** lượng nhân, áp cho mọi phần nhận nhân của suất đó;
mặc định là **nhân thịt, lượng thường**. Dòng combo được chia nhân theo từng cái từ 2026-12-21 (§4.6
luật 7, *Sửa đổi*, `U-139`).

Bánh trong suất giò **có** nhận nhân — chay, thường hoặc nhiều nhân (chủ quán chốt 2026-08-29).
Nên suất giò có **ba** giá, không phải một.

**Bảng thành phần này chỉ được sửa sau khi hết buổi bán** (chủ quán chốt 2026-09-01, §6.17). Nó
khác bảng giá §4.2 và bảng phụ thu §4.4 ở đúng chỗ đó: hai bảng kia sửa giữa giờ bán cũng được.

### 4.6 Chín quy tắc cấu tạo giá

**Cập nhật 2026-09-27:** chủ quán ghi tên khách và nhập số tiền giảm cả đơn
(D41/U-058, §8.9); **2026-10-12** U-058 đóng: có trong bản đầu, không trần, không bắt lý do (§8.9 D41). D42 đã sửa: có combo, xem §8.9. Chưa dùng công thức dưới đây như hợp đồng đầy đủ cho giảm giá.

1. **Giá một suất bán = TỔNG giá các thành phần của suất** (§4.5 cho thành phần, §4.2 cho giá từng
   thành phần). Đây là luật gốc, tám luật dưới đều là hệ quả.
2. Giá gốc của một thành phần là **giá CHAY**. Nhân là **phụ thu**, không phải một giá riêng.
3. Nhóm **"Lượng nhân" chỉ tồn tại khi nhân ≠ Chay**. ⇒ tổ hợp **Chay + Nhiều nhân là không hợp
   lệ, phải bị TỪ CHỐI**, không được âm thầm bỏ qua tuỳ chọn thừa — bếp nhận phiếu mâu thuẫn là
   hỏng món.
4. **Loại nhân không đổi giá.** Thịt, Thịt + mộc nhĩ, và Mộc nhĩ cùng mức phụ thu; chỉ **lượng
   nhân** mới đổi giá. Khách gọi combo bấm *Hỗn hợp* (§4.4) ⇒ giao diện chia ceil/floor các **phần
   nhận nhân** của combo (bánh cuốn **và** bánh trứng con, không tính giò) giữa *Thịt* và *Mộc
   nhĩ*; hàm giá vẫn cộng mỗi suất một lần theo lựa chọn của suất ấy, không có chỗ cộng mới.
5. **Phụ thu là +1.000 cho MỖI phần nhận nhân của suất.** Suất bánh cuốn ×1 · suất giò ×4 · combo
   ×4 · **suất trứng ×5** — bốn con số này là **hệ quả** của luật 1, không phải bốn con số rời cần
   nhớ thuộc lòng. Suất trứng ×5 vì cả 4 cái bánh **và** quả trứng đều nhận nhân (§4.5); chủ quán
   xác nhận thẳng con số này ngày 2026-08-30 (suất trứng nhân thường = **25.000**, không phải
   24.000).
6. **Giò không nhận nhân, nhưng 4 cái bánh trong suất giò thì có** (chủ quán chốt 2026-08-29).
7. Một dòng đơn chọn **một** loại nhân + **một** lượng nhân, áp cho **mọi phần nhận nhân** của
   suất đó. Không chọn nhân riêng cho từng cái bánh.
   **Sửa đổi 2026-12-21 — chủ repo trả lời *"có nhé"* cho `U-139`:** trong **một suất bán là combo**
   (Suất trứng · Suất giò · Combo "Đầy đủ" — ADR-129 — và combo chủ quán lập) khách **được tự chia số
   cái theo từng loại nhân**: bộ 2 Suất trứng + 1 Suất giò có 12 bánh cuốn thì chọn được 7 Thịt + 5 Mộc
   nhĩ, một suất trứng chọn được 1 Chay + 3 Thịt. Câu *"không chọn nhân riêng cho từng cái bánh"* thôi
   áp cho combo. Hợp đồng giá đã nhận hình này (mỗi suất con một bộ lựa chọn, tổng suất một món = số phần
   × số combo — `docs/product/3-be/03-ham-gia.md` §1.1), nên hàm giá không đổi: mỗi suất con vẫn cộng mức
   chủ quán đặt cho lựa chọn của nó (lượt bảy §8.9). **Suy luận của người viết, chưa phải lời chốt:**
   (a) dòng **món lẻ** vẫn một nhân một dòng — một suất bánh cuốn lẻ là một cái bánh, muốn hai nhân thì
   hai dòng, nên lời *có* không đổi gì ở đó; (b) bếp làm được số lẻ tuỳ khách là điều lời *có* ngầm nhận,
   chủ quán chưa nói thẳng; (c) lời trả lời được hỏi từ trang Yêu thích (`YEUTHICHMOI-07`), các trang gọi
   món khác chưa hiện cách chia này — đó là việc giao diện, không phải luật.
8. **Mặc định là nhân Thịt, lượng Thường** khi khách không chọn gì; canh bánh cuốn mặc định **ít rau**
   (chủ repo 2026-10-26, T-255).
9. Khách **không bao giờ** gửi giá lên; giá luôn do hệ thống tự xác định lại từ bảng giá. Nhận giá
   do khách gửi nghĩa là có ngày khách đặt được món 0đ.

### 4.7 Bằng chứng của mô hình "tổng thành phần"

Đây không phải suy đoán. Cộng giá thành phần theo §4.5 tái tạo **đúng cả ba** ô giá combo ở §4.3:

```
3 × bánh(chay 3.000)   + trứng(chay 8.000)   + giò(9.000) = 26.000   ✓ khớp
3 × bánh(thường 4.000) + trứng(thường 9.000) + giò(9.000) = 30.000   ✓ khớp
3 × bánh(nhiều 5.000)  + trứng(nhiều 10.000) + giò(9.000) = 34.000   ✓ khớp
```

Ba ô khớp liên tiếp không phải trùng hợp ⇒ **"giá suất = tổng giá thành phần"** là luật thật, và
"combo ×4" chỉ là cách nói gọn của "combo có 4 phần nhận nhân".

⚠️ Một câu từng lưu hành trong dự án nói ngược lại — *"phụ thu không nhân theo số phần bếp làm"* —
đã bị lời chủ quán ngày 2026-08-29 về suất giò phủ nhận và đã gỡ bỏ. Nếu thấy câu đó quay lại ở
bất kỳ tài liệu nào, **đó là bug**, không phải quy tắc.

### 4.8 Các tổ hợp giá bắt buộc phủ

Đây là danh sách **tổ hợp đầu vào** mà việc tính giá phải làm đúng, kèm giá kỳ vọng tính từ §4.2 và
§4.4.

| # | Món | Nhân | Lượng nhân | Rau | Giá kỳ vọng | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | Bánh cuốn | Chay | — | — | **3.000** | |
| 2 | Bánh cuốn | Thịt | Thường | — | **4.000** | |
| 3 | Bánh cuốn | Thịt | Nhiều | — | **5.000** | |
| 4 | Bánh cuốn | Thịt + mộc nhĩ | Nhiều | — | **5.000** | phải **bằng ca 3** — loại nhân không đổi giá |
| 5 | Suất trứng chín | Chay | — | — | **20.000** | 8.000 + 4 × 3.000 |
| 6 | Suất trứng tái | Thịt + mộc nhĩ | Thường | — | **25.000** | 9.000 + 4 × 4.000; phụ thu ×5 |
| 7 | Suất trứng vàng | Thịt | Nhiều | — | **30.000** | 10.000 + 4 × 5.000; phụ thu ×5 |
| 8 | Suất giò | Thịt | Nhiều | — | **29.000** | 9.000 + 4 × 5.000; giò không nhận nhân, bánh thì có |
| 9 | Combo Đầy đủ chín | Thịt | Thường | — | **30.000** | combo: phụ thu ×4 |
| 10 | Combo Đầy đủ tái | Thịt + mộc nhĩ | Nhiều | — | **34.000** | |
| 11 | Bánh cuốn | Chay | Nhiều | — | **PHẢI BỊ TỪ CHỐI** | không phải một giá, mà là luật ở §4.6.3 |
| 12 | **Giò bán rời ×3** | — | — | — | **27.000** | 3 × 9.000; giò không nhận nhân nên **nhóm nhân không được hiện** (giá có lời 2026-10-23, đóng **S-9**) |
| 13 | **Canh bánh cuốn ×2** | — | — | Ít rau | **0** | dòng 0đ **vẫn phải nằm trên đơn**: nó là việc của trạm `canh` (§4.5) và là thứ khách chọn số lượng. Một đơn *chỉ* có canh vẫn là đơn hợp lệ, tổng **0đ** |
| 14 | **Bánh trứng vàng** (bán rời) | Thịt | Nhiều | — | **10.000** | 1 quả trứng, đúng giá thành phần §4.2; quả trứng nhận nhân nên **nhóm nhân phải hiện** — phụ thu ×1 |
| 15 | **Combo Đầy đủ chín** | Bánh cuốn=Thịt / Bánh trứng chín=Chay | Bánh cuốn=Thường / Bánh trứng chín=— | — | **29.000** | 26.000 + 3 × 1.000; **mỗi suất con chọn nhân riêng** (§8.9 lượt bảy vế 2) |
| 16 | **Canh bánh cuốn** | — | — | Không rau | **0** | lựa chọn không phải mặc định vẫn **0đ** — cả ba lựa chọn rau không đổi giá (T-255) |
| 17 | Bánh cuốn | Thịt | Thường | Ít rau | **PHẢI BỊ TỪ CHỐI** | nhóm Rau **chỉ** gắn cho canh (§4.4, T-255): gửi rau cho món khác là phiếu bếp mâu thuẫn, như ca 11 |
| 18 | Combo Đầy đủ chín | Mộc nhĩ | Thường | — | **30.000** | **phải bằng ca 9** — loại nhân không đổi giá; mọi suất con cùng chọn *Mộc nhĩ* (ca Hỗn hợp theo portions xem db/tests/i034_moc_nhi_hon_hop_combo.sql) |

**Mười tám ca tính tới 2026-10-29** — đếm bảng, đừng tin câu này (`work/findings.md` **F-003**).
**Ca 18 vào bảng ngày 2026-10-29** cùng T-271: canh lựa chọn *Mộc nhĩ* phụ thu bằng *Thịt* ở combo
bốn phần nhận nhân; chế độ *Hỗn hợp* chia ceil/floor giữa Thịt và Mộc nhĩ các phần nhận nhân của
combo (bánh cuốn + bánh trứng con) ở trang khách nhưng tổng tiền không đổi — bằng chứng ở
`db/tests/i034_moc_nhi_hon_hop_combo.sql` (viết trước ở T-271). **Cột *Rau*, ca 16 và ca 17 vào bảng ngày 2026-10-26** cùng nhóm Rau (§4.4, T-255): ca 13 nay chọn *ít rau*
vì nhóm Rau bắt buộc chọn một; ca 16 canh việc lựa chọn rau **không đổi giá**, ca 17 canh việc nhóm
Rau **không lọt sang món khác**. Ca
1–10 đều tính được và đã đối chiếu khớp bảng giá §4.3 từ 2026-08-30. Ca 11 là ca duy nhất có kết
quả không phải một con số. **Ca 12 và ca 13 vào bảng ngày 2026-09-08** cùng hai dòng menu mới, và
mỗi ca canh đúng một chỗ dễ hỏng của chúng: ca 12 canh việc **hiện nhóm tuỳ chọn cho một món không
nhận nhân**, ca 13 canh việc **một dòng 0đ bị lặng lẽ bỏ khỏi đơn** vì nó không cộng thêm tiền —
bỏ nó đi thì trạm `canh` không thấy bát canh thứ hai, và đó chính là ca chủ quán kể ra khi chốt
`U-046`. **Ca 14 vào bảng ngày 2026-10-23** cùng ba dòng *bánh trứng bán rời*, canh chiều ngược
của ca 12: một món **một thành phần mà có nhận nhân** phải hiện nhóm nhân và thu phụ thu ×1.
**Ca 15 vào bảng ngày 2026-10-25** cùng T-251 (ADR-129): canh chỗ dễ hỏng nhất của *combo = `menu_combo`
thật* — **trộn nhân giữa hai suất con** của cùng một combo, mỗi suất chọn nhân riêng. Bánh cuốn chọn
Thịt+Thường cộng +1.000 mỗi suất (ba suất ⇒ +3.000), bánh trứng chín chọn Chay không cộng gì; tổng
26.000 + 3.000 = 29.000. Nếu lộ trình tính giá chỉ đọc **một** nhân chung cho cả combo thì ca này ra
sai (sẽ ra 30.000 nếu nhân Thịt áp cả trứng, hoặc 26.000 nếu nhân Chay áp cả bánh). Các ca này là
**hợp đồng với chủ quán**: đủ mọi ca mới được coi là tính giá đúng.

### 4.9 MENU — chủ quán tự gọi tên từng món, 2026-09-08

**Đây là lần đầu chủ quán đọc ra *menu gồm những gì* thành một danh sách.** Trước lượt này §4.3 có
bốn dòng giá, nhưng không lời chủ quán nào nói bốn dòng ấy **là** menu, hay menu còn món khác.
Nguyên văn 2026-09-08: *"đối với menu: tôi muốn có suất đầy đủ trứng tai, đầy đủ trứng chín, đầy
đủ trứng vàng, suất giò, suất trứng chín, suất trứng tái, suất trứng vàng. bánh cuốn khách sẽ lựa
chọn ăn bao nhiêu cái thì tuỳ. giò: khách có thể gọi bao nhiêu cũng được. canh bánh cuốn."*

Mục này chỉ ghi **món nào có mặt trên menu**. Giá và cách tính vẫn ở §4.2–§4.3, thành phần bếp làm
ra vẫn ở §4.5 — không chép một ô nào của chúng xuống đây (`work/findings.md` **F-001**).

| # | Chủ quán gọi tên | Đã có ở §4.3 chưa | Nhóm trên menu | Ghi chú |
|---|---|---|---|---|
| 1 | *đầy đủ trứng chín* | ✅ Combo "Đầy đủ" trứng chín | Combo | |
| 2 | *đầy đủ trứng tái* | ✅ Combo "Đầy đủ" trứng tái | Combo | chủ quán viết *"tai"*, đọc là **tái** — cùng ba loại trứng chín/tái/vàng của §4.2 |
| 3 | *đầy đủ trứng vàng* | ✅ Combo "Đầy đủ" trứng vàng | Combo | |
| 4 | *suất giò* | ✅ Suất giò | Combo | |
| 5 | *suất trứng chín* | ✅ Suất trứng chín | Combo | |
| 6 | *suất trứng tái* | ✅ Suất trứng tái | Combo | |
| 7 | *suất trứng vàng* | ✅ Suất trứng vàng | Combo | |
| 8 | *bánh cuốn — khách ăn bao nhiêu cái thì tuỳ* | ✅ Suất bánh cuốn (1 cái, giá theo cái) | Món lẻ | **`U-047` đóng 2026-09-08**: đó là **số lượng khách gọi**, đúng như §4.3 đang làm — không đổi gì |
| 9 | *giò — khách gọi bao nhiêu cũng được* | ✅ **Giò bán rời**, thêm vào §4.2 · §4.3 · §4.5 ngày 2026-09-08 | Món lẻ | **`U-047` đóng**: giò là **món bán rời**, khách gọi bao nhiêu chiếc cũng được. Ô giá **9.000** có lời 2026-10-23 (đóng **S-9**, §4.3) |
| 10 | *canh bánh cuốn* | ✅ **Canh bánh cuốn 0đ**, thêm vào §4.2 · §4.3 · §4.5 ngày 2026-09-08 | Món lẻ | **`U-046` đóng**: *"bưng kèm sẵn không tính tiền nhưng cần có trong menu để khách chọn"* — dòng menu **0đ có số lượng**, vì một suất đầy đủ đôi khi cần 2 bát. **`U-048` đóng cùng ngày, lượt sau**: **không suất nào bưng kèm canh**, nên con số khách chọn ở dòng này là **TỔNG số bát** bếp bưng (§4.5 · §5.3) |
| 11 | *bánh trứng chín* | ✅ **Bánh trứng bán rời** chín, thêm vào §4.3 · §4.5 ngày 2026-10-23 | Món lẻ | chủ repo chốt 2026-10-23 (T-242): một quả trứng chín, không kèm bánh, giá như thành phần §4.2 |
| 12 | *bánh trứng tái* | ✅ **Bánh trứng bán rời** tái, thêm vào §4.3 · §4.5 ngày 2026-10-23 | Món lẻ | chủ repo chốt 2026-10-23 (T-242): một quả trứng tái, không kèm bánh, giá như thành phần §4.2 |
| 13 | *bánh trứng vàng* | ✅ **Bánh trứng bán rời** vàng, thêm vào §4.3 · §4.5 ngày 2026-10-23 | Món lẻ | chủ repo chốt 2026-10-23 (T-242): một quả trứng vàng, không kèm bánh, giá như thành phần §4.2 |

**Bảy dòng đầu khớp đúng từng chữ với §4.3, không thừa không thiếu** — đây là phép đếm và phép đối
chiếu của phiên viết, không phải lời chủ quán (`work/findings.md` **F-003**): chủ quán liệt kê
bảy tên, không nói *"đúng bảy"*, nên một tên thứ tám xuất hiện sau này **không** cần ai cho phép.

**Ba dòng cuối (8 · 9 · 10) đều có lời trong ngày** — `U-047` rồi `U-046`, cùng 2026-09-08, lượt
sau nữa. Hai điều lời đáp ấy chốt, và cả hai đều là **luật**, không phải một con số lẻ:

- **Số thành phần TRONG một suất là hằng số.** Nguyên văn: *"số bánh / số giò TRONG MỘT SUẤT là
  không đổi"* ⇒ suất giò 4 bánh, suất trứng 4 bánh, combo 3 bánh — §4.5 · §4.6 · §4.8 giữ nguyên
  từng chữ. Con số khách gọi là **số lượng món bán rời**, việc của dòng đơn, không phải của cấu
  tạo suất.
- **Menu có hai dòng mới, và một trong hai không sinh một đồng doanh thu nào**: *giò bán rời*
  (giá khi ấy là hệ quả tính ra, **S-9** — có lời 2026-10-23) và *canh bánh cuốn* (**0đ**, chủ quán nói thẳng). Menu vì thế
  đi từ **bốn** lên **sáu** dòng, và mọi chỗ trong repo còn chép chữ *"bốn suất bán"* đã được sửa
  trong cùng lần sửa này (`CLAUDE.md` §7.2) — `architecture.md` §6.1 ·
  `docs/product/0-ba/ban-hang/03-lat-cat.md` §3 · `08-scenario.md`. Hàng nhật ký §7.1 ngày
  2026-08-19 **không** sửa: nó ghi đúng cái đã chốt hôm ấy.
- §4.8 đi từ mười một lên **mười ba** ca, hai ca mới canh hai chỗ dễ hỏng riêng của hai dòng này.

**Nhóm trên menu — chủ repo chốt 2026-10-23 trong hội thoại** (T-242), nguyên văn: *"bao gồm bánh cuốn,
bánh trứng, giò và canh — phần dưới là những combos"* ⇒ menu chia **hai nhóm**: **Món lẻ** (bánh cuốn,
bánh trứng bán rời, giò bán rời, canh) đứng **trên**, **Combo** (đầy đủ, suất giò, suất trứng) đứng
**dưới**. Cột *Nhóm trên menu* ở bảng trên ghi nhóm của từng dòng.

**2026-10-25 (T-244 · T-250, ADR-129):** chủ repo chọn **Combo = `menu_combo` thật** — bảy dòng nhóm
Combo chuyển khỏi `menu_item` sang `menu_combo` + `menu_combo_item` ghép từ *Bánh cuốn · Bánh trứng · Giò
bán rời*, và **mỗi suất con chọn nhân riêng**. Giá `menu_combo.price_vnd` giữ nguyên các ô §4.3 cột
*Chay* (Đầy đủ 26.000 · Suất giò 21.000 · Suất trứng 20.000) — là giá *khi mọi suất con cùng một nhân*;
tổ hợp trộn nhân là **hệ quả** của §4.6 (giá combo + Σ phụ thu theo phần nhận nhân), không phải luật mới
và không đổi §4.3 · §4.5 · §4.8 (ca 1–14 đứng nguyên). Luật phụ thu *mức mỗi suất, không nhân theo
`menu_combo_item.quantity`* bám §8.9 lượt tám vế 3 (backend tự nhân với số phần nhận nhân khi tính). Ca
15 trộn nhân vào §4.8 ở T-251 cùng mở rộng parser `--price-cases-tsv` để đọc lựa chọn theo từng suất
con.

## 5. Hai luồng bán

Quán có đúng **hai** luồng, và năm kênh ở §2 rơi vào đúng một trong hai:

| Luồng | Kênh | Đơn vị tính tiền |
|---|---|---|
| **Ăn tại bàn** (§5.1) | `qr_table` · `staff_pos` | phiên bàn — mọi lượt gọi gộp vào **một** hoá đơn |
| **Mang đi** (§5.2) | `delivery` · `pickup` · `phone_preorder` | mỗi đơn là **một** đơn vị thanh toán riêng |

Hai luật chạy xuyên cả hai luồng, nhớ trước khi đọc sơ đồ:

- **Mặc định thu tiền lúc TRAO HÀNG.** Tiền mặt hoặc VietQR, khách chọn. Riêng **đơn mang đi**,
  khách được chọn **trả trước** — nhánh tuỳ chọn, luật đầy đủ ở §6.3.
- **Đơn do KHÁCH tự gửi phải được người đứng quầy hoặc chủ quán duyệt; đơn do NHÂN VIÊN nhập thì không.** Bước duyệt tồn tại
  để chống đơn ảo — nhân viên nhập thì đã có người chịu trách nhiệm rồi.
  **Sửa đổi 2026-11-06, chủ repo:** chủ quán cũng cần nhận được đơn và có quyền điều hành tại trang Vận hành.
  Phần mở quyền duyệt hoặc từ chối đơn chờ xác nhận là cách triển khai của T-308; các quyền huỷ đơn
  đã xác nhận, hoàn tiền và thu tiền vẫn theo luật riêng ở §6.13 và §6.4.
  **Sửa đổi 2026-12-22, chủ repo chọn trong câu hỏi có sẵn phương án (T-525):** *"Mở cả hai"* — chủ quán **không nhận
  ca** cũng được **tính tiền** một bàn và **thu tiền đóng phiên** ở trang Vận hành; hoá đơn vẫn mang người thu (I-012).
  Huỷ đơn đã xác nhận (§6.13), hoàn tiền (§6.4), thu nợ và các cửa tiền khác của quầy **không** đổi.

### 5.1 Luồng ăn tại bàn — `qr_table`, `staff_pos`

Đây là luồng chiếm phần lớn doanh thu.

```
Khách ngồi bàn 5
   ├── (A) quét QR trên bàn ────┐   ← khách tự gửi ⇒ PHẢI duyệt
   └── (B) không quét được      │
         └─ quầy hỏi, đặt hộ ───┤   ← nhân viên nhập ⇒ không cần duyệt
                                ▼
                   PHIÊN BÀN 5 (mở) — gom mọi lượt gọi món
                                │
                 Quầy xác nhận đơn (chống đơn ảo)
                                │
        ┌───────────────────────┼───────────────────────┐
     TRÁNG BÁNH             GẤP BÁNH                LẤY CANH
   (tráng bánh, trứng)  (gấp, xếp đĩa, cắt giò)  (nước chấm, canh)
        └───────────────────────┴───────────────────────┘
                                │
                        Mang ra bàn 5 → khách gọi thêm → quay lại đầu
                                │
                    Quầy thu tiền (mặt / VietQR) → đóng phiên → DỌN BÀN → bàn trống
```

Sơ đồ trên là **đường thuận**. Hai nhánh đã chốt ngày 2026-08-31 không vẽ trong đó:

- **Khách không trả được ⇒ quán cho nợ** (§6.14). Phiên vẫn đóng, vẫn dọn bàn, vẫn trả bàn về
  trống — nhưng lúc đóng, POS bắt buộc ghi **ai nợ** và **nợ bao nhiêu**.
- **Khách đang ngồi bàn gọi thêm suất đem về** (§6.15). Suất ấy đi vào **chính phiên bàn** này,
  kèm note **"đem về"**; nó không rẽ sang luồng §5.2 và không thành một đơn riêng.
- **Nhóm đông ngồi ghép hai bàn** (§6.16). Sơ đồ vẽ *"PHIÊN BÀN 5"* cho gọn; thật ra một phiên
  gắn **một hoặc nhiều** bàn, và nhóm ghép trả **một** hoá đơn.

### 5.2 Luồng mang đi — `delivery`, `pickup`, `phone_preorder`

```
Khách đặt
   ├── (A) delivery       — khách bấm trên web, chọn giao tận nơi   ⇒ PHẢI duyệt
   ├── (B) pickup         — khách bấm trên web, có giờ hẹn lấy      ⇒ PHẢI duyệt
   └── (C) phone_preorder — khách gọi 0382688666, nhân viên nhập hộ ⇒ không cần duyệt
             nhân viên PHẢI hỏi: giao tận nơi hay tới lấy, và cần lúc mấy giờ
                                ▼
              MỖI ĐƠN LÀ MỘT ĐƠN VỊ THANH TOÁN RIÊNG — không gộp với gì
                                │
                 (A)(B) Quầy duyệt      (C) vào thẳng, nhân viên đã chịu trách nhiệm
                                │
        ┌───────────────────────┼───────────────────────┐
     TRÁNG BÁNH             GẤP BÁNH                LẤY CANH
   (tráng bánh, trứng)  (gấp, xếp đĩa, cắt giò)  (nước chấm — GÓI RIÊNG)
        └───────────────────────┴───────────────────────┘
                                │
                            ĐÓNG GÓI
                                │
          ┌─────────────────────┴─────────────────────┐
     GIAO TẬN NƠI                                 TỚI LẤY
   quán TỰ đi giao                          khách tới quán lấy
   đơn mang trạng thái "đang giao"                  │
          │                                        │
   trao hàng → THU TIỀN tại chỗ khách      trao hàng → THU TIỀN tại quầy
   (mặt / VietQR)                          (mặt / VietQR)
          └─────────────────────┬─────────────────────┘
                                │
                        Đơn đóng — KHÔNG có bước dọn bàn
```

**Khác luồng tại bàn ở bảy điểm.** Đây là danh sách đã biết tính tới 2026-08-30, **không phải lời
hứa là đã đủ** — gặp điểm khác thứ tám thì ghi thêm vào đây, đừng tự đoán.

1. **Cần thông tin liên hệ** của khách để gọi lại được (luồng tại bàn ẩn danh theo số bàn).
2. **Không có phiên bàn.** Mỗi đơn tự nó là một đơn vị thanh toán, không gộp với đơn nào khác —
   kể cả cùng một khách đặt hai lần.
3. Có bước **đóng gói** thay cho bước mang ra bàn, và **không có bước dọn bàn**.
4. **Nước chấm phải gói riêng** — trạm `canh` vẫn sinh việc cho đơn mang đi, chỉ khác cách đưa.
5. **`pickup` có giờ hẹn lấy**, `phone_preorder` là đơn đặt trước nên cũng có mốc giờ khách cần
   hàng. Luồng tại bàn không có khái niệm hẹn giờ.
   **Đơn đặt trước qua điện thoại KHÔNG làm ngay lúc nhận — máy nhắc POS và bếp HAI lần, trước
   giờ khách cần hàng 20 phút và 10 phút, và bếp làm lúc ấy** (chủ quán chốt 2026-10-09, đóng
   `U-077`; chủ repo chuyển lời trong hội thoại, vế *nhắc hai lần* chọn trong câu hỏi có sẵn phương
   án). Nguyên văn: *"9h20 làm , đặt lịch hen có hẹn giờ thông báo cho pos và bếp để làm"* — khách
   gọi lúc 6 giờ 10 dặn 9 giờ 30 lấy thì 9 giờ 20 bếp làm; lời bổ sung: *"nhắc 2 lần trước 20 phut
   và trước 10 phut"*. Đơn đặt hôm nay lấy ngày mai đi cùng một đường: nhắc theo giờ khách cần hàng
   của ngày mai. **Không ai phải bấm cho đơn xuống bếp** — mốc là giờ hẹn, máy nhắc. Lời không nói
   đơn có hiện trên bảng bếp trước lần nhắc đầu không, và không nói đơn nhận khi chỉ còn chưa tới
   20 phút thì nhắc thế nào; lời chỉ nói về `phone_preorder`, không nói về giờ hẹn lấy của
   `pickup`.
6. **Thu tiền lúc trao hàng, có thể ở ngoài quán** — đơn giao tận nơi thu ngay tại chỗ khách, không
   phải ở quầy. Luồng tại bàn luôn thu ở quầy lúc đóng phiên. **Và chỉ luồng này có nhánh trả
   trước** (§6.3): khách mang đi được chọn trả tiền ngay lúc đặt, khách ngồi bàn thì không.
7. **Chỉ đơn giao tận nơi có trạng thái "đang giao"** — vì quán tự đi giao, quầy phải biết đơn nào
   còn trên đường và ai đang cầm tiền chưa về.

### 5.3 Việc xuống bếp phải "nổ" ra thành phần

Khách gọi **2 suất "Đầy đủ trứng tái", thịt + mộc nhĩ, nhiều nhân**, và chọn **2 bát canh**:

```
Khách trả tiền theo: [Đầy đủ trứng tái ×2 — Thịt+mộc nhĩ, Nhiều nhân — 34.000 × 2 = 68.000]
                     [Canh bánh cuốn ×2  — 0 × 2 = 0]  ← 0đ nhưng VẪN là một dòng khách chọn
                                                          ↑ 2 dòng trên hoá đơn

Bếp phải thấy:
  trang_banh │ Bánh cuốn ×6 — thịt+mộc nhĩ, nhiều nhân
  trang_banh │ Trứng tái ×2 — thịt+mộc nhĩ, nhiều nhân
  gap_banh   │ Bánh cuốn ×6 — thịt+mộc nhĩ, nhiều nhân
  gap_banh   │ Trứng tái ×2
  gap_banh   │ Giò ×2                    ← thành phần không nhận nhân thì KHÔNG kèm mô tả nhân
  canh       │ Nước chấm — bàn 5, 2 suất ← việc cấp ĐƠN, MỌI đơn đều có,
                                            đơn mang đi thì gói riêng thay vì bưng ra bàn
  canh       │ Canh bánh cuốn ×2         ← SỐ LƯỢNG RIÊNG, khách chọn (2026-09-08),
                                            KHÔNG suy ra từ số suất; đây là TỔNG số bát,
                                            không suất nào kèm sẵn — xem ngay dưới.
                                            Khách không chọn canh ⇒ KHÔNG có dòng này
```

Số lượng = `số suất × số thành phần trong suất` (§4.5: combo = 3 bánh ⇒ 2 combo = 6 bánh).
**Bếp không bao giờ được thấy một dòng "Combo ×2" mơ hồ** — nhìn dòng đó thì không ai biết phải
tráng mấy cái bánh.

⚠️ **Bát canh là ngoại lệ của phép nhân trên, từ 2026-09-08.** Chủ quán chốt canh là một **dòng
menu khách chọn số lượng** (`U-046`): *"đôi khi 1 suất đầy đủ khách muốn có 2 bát canh"* ⇒ số bát
**không** nhân ra từ số suất, nó là con số khách gọi. Nên trạm `canh` có **hai** loại việc khác
nhau trên cùng một đơn: **nước chấm** — cấp đơn, mọi đơn đều có, không có số lượng riêng — và
**canh** — có số lượng riêng.

**Con số ấy là TỔNG số bát, không phải phần thêm — chủ quán chốt 2026-09-08** (đóng `U-048`),
nguyên văn: *"mỗi suất bếp sẽ không bưng kèm theo canh. bếp bưng canh như nào dựa vào lựa chọn
thực tế của khách"*. Nên trạm `canh` **múc đúng con số trên dòng đơn**: `×2` ở ví dụ trên là **2**
bát cho cả đơn, không phải 2 bát thêm vào một phần kèm sẵn nào — không có phần kèm sẵn nào cả.
Đơn nào khách **không** chọn canh thì **không có dòng canh** xuống bếp; dòng **nước chấm** thì vẫn
còn, vì nó là việc cấp đơn của mọi đơn (§4.5).

Nếu thành phần một suất đổi thì **sửa §4.5 trước**, rồi sửa ví dụ này cho khớp.

### 5.4 Bếp làm theo MẺ, không làm lần lượt từng suất — chủ quán chốt 2026-08-31

§5.3 nói một dòng đơn **nổ ra** thành phần nào. Mục này nói bếp **làm chúng theo thứ tự nào**, và
đây là lời chủ quán, không phải cách tổ chức do người viết tài liệu nghĩ ra.

**Năng lực bếp — con số của chủ quán:**

Quán có **2 nồi** tráng bánh cuốn. Một nồi, trong **một lần tráng**, làm được **đúng một** trong
ba tổ hợp dưới đây — không phải một sức chứa chung quy đổi được:

| Một lần tráng, MỘT nồi làm được | |
|---|---|
| **3 quả trứng** | hoặc |
| **2 cái bánh** | hoặc |
| **1 quả trứng + 1 cái bánh** | |

Đây là lời chủ quán nói thẳng, hai lần trong ngày 2026-08-31: *"1 nồi tráng bánh cuốn có thể làm
3 quả trứng và tôi có 2 nồi nên có thể làm 6 quả trứng cùng 1 lúc"*, rồi *"1 nồi có thể làm nhiều
nhất 3 trứng, hoặc làm 2 bánh, hoặc làm 1 quả trứng và 1 cái bánh cùng 1 lần tráng"*.

**Hệ quả quan trọng nhất: trứng và bánh tranh nhau cùng một cái nồi.** Không có nồi riêng cho
trứng và nồi riêng cho bánh. Nồi đang làm trứng thì **vẫn** tráng được bánh, nhưng khi ấy nồi chỉ
còn chỗ cho **1 trứng + 1 bánh** — tức nhận thêm một cái bánh làm mất hai chỗ trứng.

**Ba tổ hợp trên không quy về một đơn vị chung.** 3 trứng · 2 bánh · 1+1 không phải ba cách chia
cùng một số chỗ; đừng đặt ra "một nồi có N chỗ, trứng chiếm x, bánh chiếm y" rồi tính. Đó sẽ là mô
hình của người viết tài liệu, không phải lời chủ quán. Cần một tổ hợp thứ tư thì **hỏi chủ quán**.

Nhân lên cho **hai** nồi — đây là **phép nhân của người viết tài liệu**, không phải con số chủ quán
đọc ra, trừ con số 6 quả trứng thì chủ quán nói thẳng: tối đa **6 trứng** một mẻ, **hoặc** 4 bánh,
**hoặc** 2 trứng + 2 bánh, **hoặc** các tổ hợp trộn hai nồi khác nhau (một nồi 3 trứng + một nồi
2 bánh).

**Vì sao phải gom.** Làm lần lượt từng suất thì **mất thời gian và mất nhiệt** — một cái nồi chỉ
nấu một quả trứng là nồi chạy gần như không tải. Sáu khách vào cùng lúc gọi sáu suất đầy đủ thì
quán **không** làm xong suất người thứ nhất rồi mới bắt đầu suất người thứ hai: quán làm **sáu quả
trứng một mẻ**, rồi tráng bánh dần cho từng người. Chủ quán mô tả đúng tình huống sáu người này
làm ví dụ (2026-08-31).

⇒ **Gom việc là cách quán đang chạy, không phải một tính năng thêm vào.** Một thiết kế bắt bếp
nhận việc theo từng suất một là thiết kế bắt quán chạy chậm hơn hiện nay.

**Gom theo tổng, nhưng vẫn biết thành phẩm của ai.** Sáu quả trứng làm chung một mẻ vẫn phải về
đúng sáu bàn đã gọi chúng. Gom mà mất dấu chủ sở hữu là bưng nhầm bàn.

**Gom theo đúng thứ khách chọn.** Loại nhân và lượng nhân đi theo từng thành phần (§4.5), nên hai
cái bánh cùng tên nhưng khác lượng nhân là **hai** dòng việc, không gộp làm một. Trứng cũng vậy:
gom theo **từng loại** — chín, tái, vàng — không gom thành một con số "trứng".

**Những con số chủ quán đòi nhìn thấy — đếm được BỐN, tính tới 2026-09-01.** Ba con số đầu là
**phép đếm của người viết tài liệu** trên lời chủ quán ngày 2026-08-31; con số thứ tư được chính
chủ quán xác nhận ngày **2026-09-01** (trả lời S-4, xem dưới bảng). Không con số nào ở đây là
ranh giới chốt: chủ quán nói ra con số thứ năm thì thêm dòng, không cần xin phép ai.

| Con số | Nghĩa | Nguồn |
|---|---|---|
| **Khách đã gọi** | tổng thành phần nổ ra từ các dòng đơn (§5.3) | chủ quán, 2026-08-31 |
| **Đã bưng ra bàn** | đã tới tay khách | chủ quán, 2026-08-31 |
| **Còn thiếu** | khách đã gọi − đã bưng ra bàn | chủ quán, 2026-08-31 |
| **Đã làm xong, còn ở bếp** | bếp làm ra rồi nhưng chưa bưng ra | chủ quán, **2026-09-01** — trả lời S-4 |
| **Bàn sắp phục vụ** | bàn đã gửi lượt gọi mà **chưa có phần nào** bưng ra bàn; có ít nhất một phần đã ra thì là bàn **đang phục vụ** | chủ repo xác nhận **2026-10-21** (cách hiểu T-219 của Claude) |

**Con số thứ tư có thật, vì cái quán có thật khoảng nằm chờ ấy** (chủ quán trả lời 2026-09-01,
đóng S-4). Câu hỏi *"từ lúc bếp tráng xong một cái bánh đến lúc nó đặt xuống bàn khách, có khi nào
nó phải nằm chờ không"* được trả lời là **có**, kèm đúng ba lý do chủ quán nêu:

- **chờ đủ đĩa**,
- **chờ người rảnh tay bưng**,
- **chờ món khác của cùng bàn**.

Ba lý do này là lời chủ quán, không phải danh sách người viết tài liệu nghĩ ra; gặp lý do thứ tư
thì thêm vào đây. Hệ quả: *làm xong* và *ra tới bàn* là **hai** việc khác nhau, nên bảng ở quầy
tách chúng thành hai con số chứ không gộp.

**Ai nói cho máy biết món đã xong: người đứng quầy bấm** (chủ quán trả lời 2026-09-01). Đây là câu
hỏi thứ hai của S-4, tồn tại vì lời chốt U-009 đã bỏ mọi nút bấm ở trạm bếp — không còn nguồn nào
khác. Hai câu phải đọc cùng nhau, và chúng **không** mâu thuẫn:

- **Ba trạm bếp vẫn không bấm gì** — U-009 nguyên vẹn. Người tráng bánh, người gấp bánh, người lấy
  canh không nhận thêm một thao tác nào.
- **Nút "đã làm xong" nằm ở QUẦY**, trên POS — cùng một máy với duyệt đơn (§6.2), huỷ đơn (§6.13),
  thu tiền, ghi nợ (§6.14) và ghép bàn (§6.16).
- ⇒ Đây là thao tác **thứ sáu** người đứng quầy gánh. Con số sáu ấy là **phép đếm của người viết
  tài liệu**, không phải lời chủ quán, và nó không phải một luật — ghi ra vì nó là rủi ro vận hành
  thật: quầy là đôi tay bận nhất quán, thêm một nút là thêm một chỗ quên bấm.

**Bấm theo MẺ** (chủ quán chốt 2026-09-01, trả lời U-017). Không bấm theo từng cái, không bấm theo
cả bàn: **một lần bấm ứng với một mẻ bếp vừa làm xong**.

- Đây là câu trả lời **khớp với chính cách bếp làm** (mục này): bếp gom việc theo mẻ, nên cái mốc
  *"vừa xong"* trong quán cũng rơi theo mẻ chứ không rơi theo từng cái bánh. Bấm theo từng cái là
  bắt quầy bấm sáu lần cho một nồi trứng; bấm theo cả bàn là mất luôn con số thứ tư, vì một bàn
  thường được phục vụ bằng nhiều mẻ.
- ⇒ **Con số "đã làm xong, còn ở bếp" nhảy theo bậc, không nhảy từng đơn vị.** Bảng ở quầy có lúc
  hiện một con số vừa tăng thêm cả mẻ; đó là đúng, không phải lỗi đếm.
- ⇒ **Một mẻ phục vụ nhiều bàn thì một lần bấm phải chia được về từng bàn.** Mẻ là đơn vị **bấm**;
  bàn vẫn là đơn vị **đếm** (§5.3 — việc xuống bếp luôn ghi bàn nào gọi). Hai thứ này không thay
  nhau được.
- *Cách đọc, không phải lời chủ quán nói thẳng:* gạch đầu dòng thứ ba ở trên là hệ quả của việc
  ghép lời chốt này với §5.3. Chủ quán chỉ nói **theo mẻ**.

**Một đơn bị HUỶ sau khi bếp đã làm xong phần của nó: chỗ đã làm xong đó KHÔNG bỏ đi — nó chuyển
cho một bàn khác đang chờ đúng thứ ấy, và người đứng quầy trên POS chọn bàn nhận rồi cập nhật lại**
(chủ quán chốt 2026-09-06, trả lời U-033). Nguyên văn: *"tính vào bàn khác, pos sẽ cập nhật bánh
này đem ra cho bàn nào."*

- **Con số *"đã làm xong, còn ở bếp"* không về 0 khi đơn chủ của nó bị huỷ** — nó đổi chủ sang bàn
  được chọn. Nhu cầu (*còn thiếu*, cột thứ ba của bảng bốn con số ở trên) của **bàn nhận** giảm
  đúng bằng phần vừa nhận; của **bàn bị huỷ** thì phần đã huỷ không còn tính vào nhu cầu của nó nữa.
- **Chọn bàn nào nhận là quyết định của người đứng quầy, không phải luật máy tự gán** — cùng lối
  nghĩ *"máy không gom, người gom"* ở trên: máy chỉ bày ra ai đang chờ đúng thứ đã làm (cùng thành
  phần, cùng lượng nhân — §4.5), người ở quầy chọn và bấm.
- **Chỉ áp dụng khi có bàn khác đang chờ đúng thứ đã làm.**
- **Không bàn nào chờ đúng thứ ấy ⇒ người đứng quầy ghi chú trên POS rằng đó là bánh làm sai**
  (chủ quán chốt 2026-09-30, trả lời U-064). Nguyên văn: *"pos note thông tin bánh làm sai."* Thứ
  ấy không chuyển cho bàn nào. *Lời không nói* cái bánh, quả trứng ấy quán bỏ đi hay để lại cho
  khách sau — vế ấy chưa có luật, không tự suy.
- **Ghi chú ấy gồm gì, và ghi nhầm thì sao** (**chủ repo** trả lời trong phiên 2026-10-01, T-127 —
  lời chủ repo, không phải lời chủ quán): ghi chú là **một dấu *bánh làm sai* kèm người ghi và lúc
  ghi, thêm một ô chữ tuỳ chọn** — POS gõ thêm nếu muốn, không bắt buộc. Ghi nhầm thì **gỡ được, có
  vết**: huỷ ghi chú tại chỗ (ai huỷ, lúc nào), ghi chú cũ ở lại; huỷ rồi thì thứ ấy chuyển được cho
  một bàn khác như thường. Lược đồ: `docs/decisions.md` **ADR-077**.
**Con số thứ ba cũng do POS bấm, và đường lùi thì CÓ** (chủ quán chốt 2026-09-01, trả lời U-021 và
U-024). Hai câu này khép nốt bảng bốn con số:

- **"Đã bưng ra bàn" — người bấm là POS**, đúng chỗ đứng đã bấm *"đã làm xong"*. Lần hỏi
  2026-08-31 gộp câu này vào U-009 và nhận lại *"bỏ qua bước này, POS sẽ tự cập nhật"*, tức chưa
  trả lời **ai**; lần hỏi 2026-09-01 trả lời thẳng: **pos**. ⇒ **Cả hai mốc của một suất — làm
  xong, và ra tới bàn — đều do người đứng quầy bấm.** Ba trạm bếp vẫn không bấm gì; U-009 nguyên
  vẹn, vì nó là luật về **bếp**, không phải luật về quầy.
  **Sửa đổi 2026-11-06, chủ repo:** chủ quán điều hành trên trang Vận hành nên cũng được bấm
  *đã bưng ra bàn* cho một bàn. Đây là mở quyền trên cùng cửa có vết, không mở nút *đã làm xong*
  theo mẻ hay các cửa tiền của quầy.
  **Sửa đổi 2026-12-21, chủ repo (T-515):** nguyên văn *"Theo luật đã có, mẻ do người đứng quầy bấm và
  do chủ quán bấm."* ⇒ nút *đã làm xong* theo mẻ **cũng** mở cho chủ quán, không cần nhận ca — câu
  *"không mở nút đã làm xong theo mẻ"* ở trên hết hiệu lực từ ngày này. Lùi mẻ, chuyển phần đã làm,
  ghi bánh làm sai và các cửa tiền của quầy **không** đổi (chủ repo chỉ nói *"bấm mẻ"*). Ba trạm bếp
  vẫn không bấm gì (U-009). Xem ADR-090 *Sửa đổi 2026-12-21*.
  **Sửa đổi 2026-12-22, chủ repo chọn trong câu hỏi có sẵn phương án (T-525):** *"Mở cả ba"* — chủ quán không nhận ca
  cũng được **lùi một mẻ**, **chuyển** phần đã làm của đơn huỷ sang bàn khác, **ghi và huỷ ghi** bánh làm sai; vết mang
  người bấm. Câu *"lùi mẻ, chuyển phần đã làm, ghi bánh làm sai … không đổi"* ở trên hết hiệu lực từ ngày này.
- **"Đã bưng ra bàn" bấm theo SỐ CÁI của từng thứ, cho MỘT bàn** (chủ quán chốt **2026-10-09**,
  trả lời **S-5**; chủ repo chuyển lời trong hội thoại P3-10) — nguyên văn *"pos sẽ bấm số lượng
  hàng hoá đem ra sau đó pos sẽ bấm đã bưng ra bàn"*; vế *đếm theo gì, cho ai* chọn trong câu hỏi có
  sẵn phương án: **"số cái từng thứ, cho 1 bàn"** (ví dụ: bàn 5 — 3 bánh trứng chín, 1 bát canh).
  Hai bước: nhập số, rồi bấm. ⇒ Không bấm theo mẻ, không bấm theo suất, và máy **không** tự chia một
  con số về nhiều bàn.
- ⇒ *Cách đọc của phiên, không phải lời chủ quán:* **"từng thứ"** là đúng một hàng của bảng nhu cầu
  (trạm + thành phần + nhân, §5.4 ở trên); bàn đã làm nhiều cái hơn số vừa bưng thì máy đánh dấu
  **cái của lượt gọi sớm hơn trước** — các cái cùng thứ cùng bàn như nhau, chỉ khác lúc đơn nào xong;
  **đơn mang đi / giao** (không có bàn) bấm cùng cách, coi đơn ấy là *"bàn"* của nó. Ba vế này là
  **ADR-090** *Sửa đổi* 2026-10-09, không phải lời chủ quán.
- **Bấm nhầm thì LÙI ĐƯỢC, và không có mốc thời gian cứng** — lời chủ quán: *"có đường lui. thời
  gian tuỳ theo thực tế để pos quyết định"*. Không có "trong vòng N phút": người đứng quầy nhìn
  tình huống thật rồi quyết, đúng cùng một kiểu với quyền hoàn tiền ở §6.4.
- ⇒ *Cách đọc, không phải lời chủ quán nói thẳng:* **vì không có luật cứng nên mỗi lần lùi phải để
  lại vết** — lùi mẻ nào, lúc mấy giờ, ai bấm. Đây không phải luật mới mà là §6.4 áp cho cùng một
  hình dạng: chỗ nào người quyết từng ca thay cho luật cứng, chỗ đó phải truy ngược được (§6.10,
  lệch 1 đồng cũng phải tìm ra lý do).
- **Đơn GIAO TẬN NƠI cũng vậy — vẫn là POS bấm** (chủ quán chốt **2026-09-04**, trả lời U-031).
  Lần hỏi 2026-09-01 không nhắc tới ca này, và ca này là ca duy nhất mà lúc suất tới tay khách thì
  người có mặt **không** phải người đứng quầy: *nhân viên quán* đi giao, người đã giữ hai nút
  *đã giao* + *đã thu tiền* (§6.7). Lời chủ quán 2026-09-04 chỉ có một từ — *"pos"* — và nó khép
  ca ấy lại: **không** có ngoại lệ, mốc *"đã ra bàn"* của mọi việc trạm đều do quầy bấm, kể cả khi
  suất ấy sắp rời quán. ⇒ *Người đi giao vẫn không bấm mốc nào của bảng bếp*, đúng hình dạng
  U-009: người ở ngoài quầy không nhận thêm thao tác nào.
- ⇒ **Lúc nào** quầy bấm mốc ấy cho một đơn giao: **lúc đơn rời quán — cùng mốc quầy đã bấm để
  đưa đơn sang `Đang giao`** (chủ repo xác nhận **2026-10-21**, đóng **S-6** ở §7.2; lời 2026-09-04
  từng chỉ nói **ai** bấm). ⇒ Quầy không chờ người đi giao báo về mới bấm.
- ⇒ *Chỗ từng chưa có lời, nay đã chốt — **U-049**, đóng **2026-09-08**:* tài liệu ở đây gọi người
  đi giao là *"nhân viên quán"* và không nói thêm; §3 chia **bốn vai** cho **năm trạm việc**, mà
  *đi giao* **không** phải một trạm. Chủ quán đã trả lời: **người đi giao là một trong bốn vai của
  §3**, không phải người thứ năm, và **POS chỉ định** ai đi từng lần — nguyên văn *"1 trong bốn vai
  trên có thể là bất cứ ai pos sẽ chỉ định."* Lời chốt và hệ quả của nó ở **§3**; đừng chép xuống
  đây (`work/findings.md` **F-001**). Vế §6.7 **không đổi một chữ**: hai nút *đã giao* + *đã thu
  tiền* vẫn không hỏi người bấm là ai, đúng như U-049 tự khai *"chưa chặn"* lúc còn mở.
- ⇒ *Phép đếm của người viết tài liệu, không phải lời chủ quán:* *"đã bưng ra bàn"* là thao tác
  **thứ bảy** người đứng quầy gánh, sau *"đã làm xong"* là thứ sáu. Con số bảy không phải một
  ranh giới; nó ghi ở đây vì nó là rủi ro vận hành thật — quầy là đôi tay bận nhất quán, và nay
  quầy bấm **cả hai** mốc của mỗi suất.

**Người đứng quầy phải nhìn được những thứ dưới đây cùng một lúc** — chủ quán liệt kê ngày
2026-08-31; **đếm được sáu, tính tới ngày đó**. Sáu là phép đếm của người viết tài liệu, không
phải một ranh giới chủ quán chốt (khác hẳn "đúng năm kênh" ở §2, thứ *là* quyết định). Thấy thứ
thứ bảy thì thêm vào đây:

1. Tổng **còn phải làm**, tách theo từng thành phần: bánh cuốn · trứng theo từng loại (chín, tái,
   vàng) · giò · nước chấm, kèm nhân và lượng nhân.
2. Số ấy **chia cho bàn nào**.
3. Bàn nào **đang ăn**, bàn nào **đang chờ món**.
4. Mỗi bàn **đã được phục vụ bao nhiêu**.
5. Mỗi bàn **còn thiếu gì**.
6. Hiện tại quán **đang thế nào** — bao nhiêu bàn chờ, bao nhiêu bàn đang phục vụ.

Đây là **một** thứ chủ quán mô tả: *"tôi cần nắm được hiện tại quán thế nào"*. Sáu dòng trên là
sáu phần của cùng một cái nhìn đó, không phải sáu màn hình.

**Ba chỗ từng để trống, chủ quán trả lời hết ngày 2026-08-31** (trước đó là U-008, U-009, U-010 ở
`docs/product/99-unknowns.md`):

**1 · Không có nút bấm nào ở trạm bếp.** Câu hỏi *ai bấm "đã làm xong" và "đã bưng ra bàn", theo
từng cái hay theo cả mẻ* được chủ quán trả lời bằng cách **bỏ bước ấy đi**: *"bỏ qua bước này, POS
sẽ tự cập nhật được bao nhiêu cái cho từng bàn"*. Người tráng bánh, người gấp bánh và người lấy
canh **không** phải bấm gì để báo xong — bắt bếp bấm là thêm việc cho ba đôi tay đang bận. Con số
"mỗi bàn đã được bao nhiêu" sinh ra ở **POS**, không sinh ra ở bếp.

**Cập nhật 2026-09-01 (S-4): luật này còn nguyên một chữ, nhưng nó nói về BẾP, không nói về quầy.**
Ngày 2026-09-01 chủ quán chốt là có một nút *"đã làm xong"* và **người đứng quầy** bấm nó (xem
bảng bốn con số ở trên). Ba trạm bếp vẫn không bấm gì. Đọc câu này thành *"cả quán không ai bấm
báo xong"* là đọc sai — chỗ đứng khác nhau, không phải luật khác nhau.

**2 · Đơn mang đi KHÔNG nằm chung bảng gom việc với bàn.** Chủ quán trả lời thẳng: **không**. Bảng
gom việc ở quầy là bảng **theo bàn**; ba kênh không gắn bàn (§2, §5.2) không đổ vào đó.

**3 · Nhưng khách ĐANG NGỒI BÀN gọi thêm suất để đem về thì suất ấy thuộc BÀN, không thành đơn
mang đi.** Lời chủ quán: *"có những lúc bàn đang ăn gọi đem về thì sẽ thêm suất cho bàn đó và note
lại là đem về; thế này quản lý đơn giản hơn, nhưng mục note đem về cần rõ ràng"*. Ba hệ quả:

- Suất đem về ấy vào **chính phiên bàn** đang mở, nên nó nằm trong **một** hoá đơn của bàn (§6.1)
  và được **tính vào nguồn "phiên bàn"** của báo cáo doanh thu, không tính vào nguồn "đơn lẻ"
  (§6.9). Không mở một đơn `pickup` hay `delivery` nào cho nó.
- Suất ấy **vẫn nằm trên bảng gom việc theo bàn** — vì nó là suất của bàn đó. Đây không phải ngoại
  lệ của luật 2 ở trên: luật 2 nói về ba kênh không gắn bàn, còn suất này gắn bàn.
- **Note "đem về" phải rõ ràng** — chủ quán nhấn đúng chữ này. Bếp và người bưng phải đọc ra ngay
  suất nào ăn tại chỗ, suất nào gói lại; đọc nhầm là khách mang về một đĩa không gói, hoặc một
  suất bị gói trong khi khách ngồi ăn.

**Và điều chủ quán đã chốt về quyền của máy: máy KHÔNG gom, người gom.** Ngày 2026-08-31 chủ quán
trả lời câu *hệ thống chỉ hiện tổng nhu cầu, hay được phép tự chia mẻ*: **hệ thống chỉ hiện tổng
nhu cầu để người tự gom — *"máy không làm, để người làm"***. Hệ thống **không** tự chia mẻ, **không**
tự xếp nồi, **không** tự quyết thứ tự làm và **không** đề xuất mẻ. Nó bày ra các con số ở trên; ai
gom, gom mấy quả, làm trước làm sau là quyết định của người ở bếp và ở quầy. Đây là một **ranh
giới đã chốt** như bốn ranh giới ở §6.12 — cho máy chia mẻ là đổi phạm vi, phải xin phép chủ quán.

### 5.5 Nhận xét và ghi chú của một phiên bàn — lời 2026-12-21

**Chủ repo chọn trong câu hỏi có sẵn phương án 2026-12-21** (T-519, ba lượt hỏi; chữ của phương án do Claude viết sẵn),
sau khi mô tả luồng bán tại bàn kết thúc bằng *"lấy thêm nhận xét của khách nữa hoặc chủ comment cho lượt phục vụ này"*.
Lời của chủ repo, chưa có xác nhận lời đến từ chủ quán. Câu hỏi và phương án: `docs/product/99-unknowns.md` U-140…U-151.

1. **"Một lượt phục vụ" là một PHIÊN BÀN** — một lần khách ngồi bàn, từ lượt gọi đầu tới lúc thu tiền, gồm mọi lượt gọi
   thêm (§5.1, §6.1). Không gắn vào từng lượt gọi, không gắn vào hoá đơn. **Chỉ bán tại bàn**: đơn giao tận nơi, đến lấy,
   đặt qua điện thoại không có nhận xét.
2. **Bốn bên được viết**: khách, chủ quán, người đứng quầy, nhân viên khác (người ở các trạm).
3. **Khách chỉ chấm sao 1–5** — không chữ, không ảnh, không nhãn chọn nhanh. **Mỗi điện thoại một lượt** cho một phiên;
   chấm lại trên cùng máy thì **thay** số cũ. **Không cần đăng nhập**: ai đã quét mã QR của bàn trong phiên ấy đều chấm
   được, máy không biết là ai.
4. **Người của quán chỉ ghi chữ** — không chấm sao.
5. **Hạn viết — như nhau cho khách và người của quán:** từ lúc phiên mở, qua lúc thu tiền, **tới hết ngày bán** của
   phiên ấy; sang ngày bán sau thì thôi.
6. **Ai xem:** **chủ quán và người đứng quầy** xem mọi sao và ghi chú. Khách không xem. Nhân viên khác **chỉ đọc lại dòng
   chính mình viết**, không thấy sao của khách hay ghi chú của người khác.
7. **Sửa và ẩn:** không ai sửa chữ đã ghi. **Chủ quán ẩn** được một dòng, **kèm lý do**; máy giữ ai ẩn, lúc nào, không xoá
   hẳn. Khách chấm lại trên máy mình trong hạn vẫn được (điểm 3).

*Cách đọc của phiên, chưa phải lời* (**F-004**) — cơ chế ở **ADR-173**: *ngày bán của phiên* là ngày bán lúc phiên mở (không
phiên nào bắc qua 00:00 — `docs/product/1-system-design/02-thoi-gian-ngay-ban.md`); *mỗi điện thoại* là mỗi trình duyệt
đã quét mã, nhận ra bằng một khoá ngẫu nhiên máy giữ, xoá dữ liệu trình duyệt là thành máy mới; *người đứng quầy* là người
đang nhận ca quầy; độ dài ghi chú theo nhóm 500 chữ của ADR-155; chủ quán ẩn được không giới hạn thời gian.

## 6. Hai mươi bảy quy tắc nghiệp vụ phải đúng

1. **Khách gọi thêm khi quầy đã bắt đầu thu tiền vẫn thuộc CÙNG phiên, CÙNG một hoá đơn.** Phiên
   ở trạng thái "chờ thanh toán" **chưa** giải phóng bàn. Tách ra hoá đơn thứ hai ⇒ **thu thiếu
   tiền** — đây là lỗi tiền nguy hiểm nhất của luồng tại bàn.
   - **Thanh toán một bàn chỉ thu tiền các phần ĐÃ BƯNG RA BÀN** (chủ repo chọn trong hội thoại
     **2026-10-21**, trang Vận hành của chủ quán, T-224). Câu hỏi: *"Khi bấm số tiền để thanh toán
     một bàn, quán thu bao nhiêu?"*; phương án được chọn: *"Chỉ tiền món đã ra — món chưa ra bị bỏ
     khỏi hoá đơn lúc thanh toán"* (*lời chọn*, chữ do Claude viết sẵn). Vẫn **một** hoá đơn cho cả
     phiên — luật trên không đổi; đổi là hoá đơn ấy cộng gì. **Phần chưa ra lúc thanh toán bị huỷ,
     bếp dừng làm**, và luật áp cho **mọi** lần đóng phiên bàn, không riêng trang Vận hành (chủ repo
     chọn trong hội thoại **2026-10-22**, đóng U-103; nguyên văn hai phương án được chọn: *"Huỷ, bếp
     dừng làm"* · *"Mọi lần đóng phiên"*). Một **suất ra dở** — combo hay món nhiều thành phần mới ra
     một phần — thì **không thu suất đó** (chủ repo chọn 2026-10-22, nguyên văn *"Không thu suất
     đó"*): chỉ suất đã ra hết mới vào hoá đơn, phần đã bưng của suất dở quán chịu. Tới khi T-227 xong, máy vẫn thu đủ mọi phần đã gọi
     (`docs/product/3-be/04-luong-tai-ban.md` §4).
2. **Đơn do KHÁCH tự gửi phải được người đứng quầy hoặc chủ quán duyệt trước khi xuống bếp; đơn do NHÂN VIÊN nhập thì
   không.** Phải duyệt: `qr_table`, `delivery`, `pickup`. Không cần duyệt: `staff_pos`,
   `phone_preorder`. Lý do là mục đích của bước duyệt — chặn đơn ảo — chỉ có nghĩa với đơn không
   ai chịu trách nhiệm. Đơn chưa duyệt **không sinh việc ở bất kỳ trạm nào**.
   - **Mã QR dán ở một bàn: chỉ CHỦ QUÁN được đổi, và quán đổi khi bị hack** (chủ quán chốt
     2026-09-28, trả lời `U-062`, T-118). Nguyên văn: *"chủ quán đổi , khi quán bị hack"*. Người
     đứng quầy **không** đổi mã. *Bị hack* đọc là: mã của bàn đã lộ hoặc bị người ngoài dùng để
     gọi món — cách đọc của Claude Code, chưa được chủ quán xác nhận thêm. Không có lịch đổi định
     kỳ nào được nêu, nên không tự đặt. In và dán lại tem là việc tay của quán; mệnh đề máy phải
     giữ khi đổi mã ở `quality/invariants.md` **I-023**.
3. **Mặc định thu tiền lúc trao hàng; riêng đơn mang đi, khách ĐƯỢC CHỌN trả trước** (chủ quán
   chốt 2026-08-30). Đường mặc định không đổi: ăn tại bàn thu ở quầy lúc đóng phiên · tới lấy
   thu ở quầy lúc khách tới · giao tận nơi thu **tại chỗ khách**, lúc đưa hàng. Cả ba trường
   hợp khách đều được chọn **tiền mặt hoặc VietQR**.
   - **Trả trước là tuỳ chọn của khách, cho cả ba kênh mang đi** (`delivery`, `pickup`,
     `phone_preorder` — §5.2). Khách không chọn gì thì đơn đi đường mặc định ở trên. **Luồng ăn
     tại bàn không có nhánh trả trước** — phiên bàn còn mở thì còn gọi thêm được, nên chưa
     chốt được số tiền để trả (§6.1).
   - ⇒ **Huỷ một đơn ĐÃ trả trước thì sinh việc hoàn tiền, xử theo §6.4** — quầy quyết từng ca
     và phải ghi vết. Đơn **chưa** trả tiền thì huỷ không sinh việc gì về tiền.
   - **Đơn trả trước trả bằng đúng hai phương thức đang có, và POS xác nhận vào lúc nhận tiền**
     (chủ quán chốt 2026-08-31, trả lời U-005). Không có phương thức thứ ba, không có cổng thanh
     toán nào: vẫn là **tiền mặt** hoặc **chuyển khoản VietQR**. Và mốc xác nhận là **lúc tiền
     thật sự tới tay quán** — người ở POS bấm xác nhận đã nhận tiền tại đúng thời điểm đó, không
     phải lúc khách bấm chọn "trả trước". VietQR ở đây là **tĩnh** (§1) nên hệ thống vẫn không tự
     biết tiền đã về; chọn "trả trước" là **ý định của khách**, còn "đã nhận tiền" chỉ do người
     bấm ở POS tạo ra. POS đặt ở quầy (§6.13) nên người bấm là **người đứng quầy**.
4. **Hoàn tiền: có, nhưng không có luật cứng — người ở quầy quyết định từng trường hợp** (chủ quán
   chốt 2026-08-30). Không phải mọi ca đều được hoàn, và cũng không cấm hoàn; quầy nhìn tình huống
   thật rồi quyết.
   ⇒ Chính vì **không có luật cứng nên mọi lần hoàn phải để lại vết**: hoàn bao nhiêu, cho đơn nào,
   ai bấm, lý do gì. **Người đứng quầy là người làm việc ghi vết đó** (chủ quán xác nhận
   2026-08-30) — cùng một người vừa quyết vừa ghi, nên không có ca nào hoàn tiền mà không ai đứng
   tên. Không có vết thì đối soát cuối ngày (§6.10) sẽ lệch mà không ai truy được — mà
   luật đối soát nói *lệch 1 đồng cũng phải tìm ra lý do*.
   - **Một lần hoàn tiền trừ vào doanh thu của NGÀY HOÀN, không phải ngày bán gốc** (chủ quán chốt
     2026-09-01, trả lời U-019). Bán hôm thứ Hai, hoàn hôm thứ Tư ⇒ doanh thu thứ Hai **giữ
     nguyên**, doanh thu thứ Tư bị trừ đi khoản đã hoàn.
   - ⇒ **Luật này NGƯỢC CHIỀU với luật nợ ở §6.14, và đó là chủ ý — đừng nhớ nhầm thành một.** Nợ
     tính vào **ngày ghi nợ** (ngày bán) dù tiền về sau; hoàn tính vào **ngày hoàn** dù hàng bán
     trước đó. Hai luật, hai chiều.
   - *Cách đọc, không phải lời chủ quán nói thẳng:* hai ca khác nhau ở chỗ **cái gì đã xong**. Một
     khoản nợ vẫn là một bữa ăn **đã bán xong**, chỉ có tiền là về muộn — nên nó thuộc ngày bán.
     Một lần hoàn thì không sửa lại chuyện đã bán; nó là **một quyết định mới của người đứng quầy**
     trong ngày hôm ấy (§6.4 không có luật cứng, quầy quyết từng ca) — nên nó thuộc ngày quyết.
   - ⇒ **Doanh thu của một ngày đã đối soát xong không bao giờ đổi về sau.** Đây là hệ quả đắt nhất
     của lời chốt này: mọi thứ xảy ra sau khi đóng sổ một ngày đều rơi vào ngày mới, nên con số đã
     ký hôm qua đọc lại lúc nào cũng bằng chính nó.
   - **Trả lại bằng gì — cũng không có luật cứng, POS quyết từng ca** (chủ quán chốt 2026-09-08,
     trả lời `U-044`). Nguyên văn: *"tuỳ vào tình hình thực tế, pos quyết định."* Khách đã chuyển
     khoản mà cần hoàn thì quầy có thể đưa **tiền mặt lấy trong két**, cũng có thể **chuyển khoản
     lại** — không đường nào bị cấm, không đường nào là mặc định. Cùng hình dạng với quyền hoàn ở
     trên: người đứng quầy nhìn tình huống thật rồi quyết.
   - ⇒ *Cách đọc, không phải lời chủ quán nói thẳng:* **vết hoàn tiền phải ghi thêm một câu thứ năm
     — trả lại bằng phương thức nào.** Phần tiền mặt và phần chuyển khoản đối soát bằng **hai nguồn
     khác nhau** (§6.10), nên một lần hoàn trả ra ở phương thức **khác** với phương thức đã thu làm
     lệch **cả hai** phép đối chiếu cùng lúc, ngược chiều nhau: hoàn tiền mặt cho khoản đã chuyển
     khoản ⇒ két **vơi** đi một khoản mà doanh thu tiền mặt không hề chứa; hoàn chuyển khoản cho
     khoản đã thu tiền mặt ⇒ két **giữ nguyên** trong khi doanh thu tiền mặt bị trừ. Không ghi
     phương thức thì chỗ lệch ấy không truy ra được — đúng thứ ngưỡng 0đ cấm. Hệ quả cho phép trừ
     tiền két: `quality/invariants.md` **I-021** (viết lại 2026-09-15, `docs/decisions.md`
     **ADR-046**).
5. **Thông tin liên hệ cho ba kênh không gắn bàn.** Hai trường **bắt buộc**, phần còn lại người ở
   quầy điền theo tình huống thật lúc đó (chủ quán chốt 2026-08-30):

   | Trường | `delivery` | `pickup` | `phone_preorder` |
   |---|---|---|---|
   | **Số điện thoại** | **bắt buộc** | **bắt buộc** | **bắt buộc** |
   | **Địa chỉ giao** | **bắt buộc** | không cần | **bắt buộc nếu chọn giao tận nơi** |
   | Tên / cách xưng hô | nên có | nên có | nên có |
   | Giờ khách cần hàng | nên có | **bắt buộc** (giờ hẹn lấy) | **bắt buộc** |
   | Ghi chú (lối vào, mốc đường…) | tuỳ tình huống | tuỳ tình huống | tuỳ tình huống |

   Hai trường bắt buộc là **hệ quả của luồng**, không phải sở thích: không có số điện thoại thì
   không gọi lại được khi tới nơi, không có địa chỉ thì quán tự đi giao vào đâu. **Chủ quán xác
   nhận thẳng hai trường này là bắt buộc (2026-08-30)** — trước đó chúng mới là suy ra từ luồng.
6. **Mọi đơn đều có nước chấm — kể cả đơn mang đi.** Trạm `canh` sinh việc cho **mọi** đơn, không
   riêng đơn tại bàn; đơn mang đi thì gói riêng. Bỏ sót là khách nhận bánh không có nước chấm.
   - **Nước chấm cũng được ghi đem ra** (chủ repo chọn trong câu hỏi có sẵn phương án **2026-12-21**, T-519, nguyên văn
     *"Thêm ô ghi đem ra nước chấm"*; phương án bị bỏ: *không tính nước chấm vào phần chưa ra* · *để nguyên*). Ở bàn, quán
     bấm đem ra nước chấm như mọi thứ khác; chưa bấm thì nước chấm vẫn là **chưa ra**. Màn: T-517.
7. **Quán tự đi giao, và đơn giao tận nơi mang trạng thái "đang giao".** Quầy phải nhìn được đơn
   nào còn trên đường và ai đang cầm tiền chưa về. Giao xong bấm **đã giao + đã thu tiền** cùng lúc.
   - **POS bấm mốc VÀO trạng thái ấy** (chủ quán chốt 2026-09-01, trả lời U-023). Trước đó mới chốt
     mốc **ra** — người đi giao bấm *đã giao + đã thu tiền*; mốc **vào** thì chưa ai nói. Nay đủ hai
     đầu: **quầy bấm lúc đơn rời quán**, người đi giao bấm lúc giao xong. ⇒ Cùng một lý do với
     §6.13: quầy là chỗ nhìn thấy **ai đang cầm tiền chưa về**, nên quầy phải là chỗ đánh dấu lúc
     tiền rời quán.
8. **Nút "Tạm dừng nhận đơn" của chủ quán có ưu tiên CAO HƠN giờ mở cửa** — dùng khi hết nguyên
   liệu giữa buổi. Ngoài giờ bán, web khoá nút đặt và hiện *"Quán mở cửa 6h–11h sáng"*.
   Khi khách đã bấm gửi mà bị từ chối vì ngoài giờ, web hiện *"Đơn chưa được gửi. Quán mở cửa
   6h–11h sáng"* ngay sát nút đặt (2026-11-08, chủ repo chọn trong hội thoại, `T-311`. *Lời chọn:*
   phương án *"Nói rõ đơn chưa gửi"* do Claude viết sẵn; giữ nguyên câu giờ mở cửa phía sau là suy
   ra của Claude).
   Lúc quán đang tạm dừng, web hiện *"Quán đang tạm dừng nhận đơn. Bạn vui lòng quay lại sau ít phút
   hoặc gọi hotline 0382688666 để đặt."* (2026-10-21, chủ repo chọn trong hội thoại, `P4-10`. *Lời
   chọn:* câu là chữ Claude viết sẵn trong phương án *"Câu trung tính + hotline"*; số hotline lấy ở §1.)
   **Đơn đã đặt trước đó thì vẫn chuyển được vào bàn** (§2, `VDB-13`), cả lúc đang tạm dừng lẫn sau giờ bán: quán nhận đơn ấy rồi,
   khách chỉ đổi chỗ ăn. Gọi thêm món mới thì vẫn bị chặn (chủ repo chọn trong câu hỏi có sẵn phương án 2027-01-01: *"Cho phép"*;
   chưa có xác nhận lời đến từ chủ quán).
9. **Một khoản tiền gắn với đúng MỘT đơn vị tính tiền** — hoặc một phiên bàn, hoặc một đơn lẻ,
   không bao giờ cả hai. ⇒ **báo cáo doanh thu phải cộng từ CẢ HAI nguồn**; bỏ sót một nguồn là
   báo cáo thiếu tiền.
10. **Đối soát cuối ngày.** Trong 2 tuần đầu chạy thật, mỗi tối đối chiếu doanh thu hệ thống với
    **ba** nguồn: **sổ giấy**, **tiền trong két**, và **tin nhắn báo có của phần khách chuyển
    khoản** (chủ quán chốt 2026-09-01, trả lời U-019). **Lệch 1 đồng cũng phải tìm ra lý do.** Đây
    là cổng chất lượng mạnh nhất của cả dự án, mạnh hơn mọi bài kiểm thử.
    - **Nguồn thứ ba tồn tại vì két không giữ tiền chuyển khoản.** Quán có hai phương thức (§1) mà
      chỉ một đi qua két, nên so doanh thu với mỗi *sổ giấy + két* thì phần VietQR không có gì để
      đối chiếu. Chủ quán trả lời thẳng: *"đối chiếu qua tin nhắn khách chuyển khoản"* — tin nhắn
      báo có trên điện thoại là bản ghi độc lập của phần ấy.
    - ⇒ **Đối soát chia theo PHƯƠNG THỨC, không cộng gộp.** Phần tiền mặt so với két; phần chuyển
      khoản so với tin nhắn. Cộng hai phần lại rồi so với một con số tổng thì một chỗ thiếu ở két
      có thể bị một chỗ thừa ở ngân hàng che mất, và ngưỡng 0đ không còn nghĩa gì.
    - ⇒ **Một lần thu chia hai phương thức (§6.18) phải ghi rõ từng phần**, nếu không thì không
      xếp được vào nguồn nào để đối chiếu.
    - **Chỉ CHỦ QUÁN bấm "đối soát xong" — mọi ngày; ngày két lệch thì chủ quán bấm được, nhưng
      phải ghi giải thích** (chủ quán chốt 2026-10-09, đóng `U-073`). Nguyên văn: *"chỉ có chủ quán
      dc bấm và cần note đi giải thích"*; chủ repo chuyển thêm lời chọn trong câu hỏi có sẵn
      phương án: câu ấy áp cho **mọi ngày**, ngày khớp 0đ cũng vậy — POS không bấm đối soát xong.
      Luật *lệch 1 đồng cũng phải tìm ra lý do* vẫn đúng: lý do tìm ra được ghi thành giải thích,
      ngày ấy đóng được mà không phải sửa sổ cho hết lệch. *POS hoặc chủ quán ngồi lại chấm con số*
      sau nhập bù (§6.27) là việc **chấm**, không phải lần bấm này.
    - **Số đếm két của một ngày đã đối soát xong mà đếm nhầm thì CHỦ QUÁN sửa** (chủ quán chốt
      2026-10-09, đóng `U-074`). Nguyên văn: *"chủ quán"*.
    - **Sửa số đếm của ngày đã đối soát xong thì ngày ấy phải BẤM "ĐỐI SOÁT XONG" LẠI, và lần sửa
      phải GHI LÝ DO** (chủ quán chốt 2026-10-10, đóng `U-078`; chủ repo chuyển nguyên văn trong hội
      thoại: *"cần bâms đối soát lại và ghi thêm lý do"*). Lần bấm lại theo đúng luật ở trên: chỉ chủ
      quán, ngày còn lệch thì kèm giải thích.
    - ⇒ *Cách đọc của phiên, không phải lời chủ quán:* lần sửa **mở lại** ngày ấy — dấu *đối soát
      xong* cũ không còn đứng cho con số mới, nên ngày ấy là *chưa đối soát xong* cho tới lần bấm
      lại; dấu cũ, con số cũ và lý do sửa được giữ làm vết, không xoá. Lời không nói trong lúc chưa
      bấm lại có được ghi thêm tiền vào ngày ấy không — đường sửa (`T-146`) chỉ mở cho số đếm.
11. **Sổ giấy là kế hoạch dự phòng BẮT BUỘC.** Mất điện, mất mạng, hoặc máy hỏng ⇒ quán chuyển sang
    ghi tay và **không dừng bán**.
    - **Người giữ sổ và người nhập lại: POS hoặc chủ quán** (chủ quán chốt 2026-09-02, trả lời
      U-025). Không giao cho trạm bếp nào — vẫn đúng một cửa như mọi việc chạm tiền khác (§6.13).
    - **Nhập lại NGAY KHI CÓ THỂ, không có mốc giờ cứng** (cùng lời chốt). Chủ quán nói thẳng:
      *"nhập ngay khi có thể… túm lại khi có thể sẽ nhập"*. Không có luật *"phải nhập trước cuối
      ngày"* — người làm nhìn tình hình thật rồi nhập.
    - **Có điện lại giữa buổi thì quay lại làm trên hệ thống ngay, phần ghi tay cập nhật sau**
      (cùng lời chốt). Bán tiếp là việc gấp, nhập bù là việc sau — không bắt quán dừng bán để gõ
      cho kịp sổ.
    - ⇒ *Cách đọc, không phải lời chủ quán nói thẳng:* vì không có mốc cứng, **đối soát cuối ngày
      (§6.10) có thể chạy khi phần ghi tay chưa vào máy hết**. Ngày mất điện là ngày bảng đối soát
      phải đọc được *"còn N lượt bán trên giấy chưa nhập"*, nếu không thì ngưỡng **0đ** sẽ báo lệch
      mà lý do chỉ là chưa gõ xong. Đây là hệ quả của lời chốt, phải nói ra chứ đừng để §6.10 tự vỡ.
    - **Lượt bán ghi trên giấy tính doanh thu vào NGÀY QUÁN BÁN, không phải ngày gõ vào máy**
      (chủ quán chốt **2026-09-04**, trả lời **U-032** — nguyên văn: *"bán"*). Hôm mất điện quán
      bán 30 suất ghi giấy, hôm sau mới nhập ⇒ 30 suất ấy nằm trong doanh thu của **hôm mất điện**.
      Cùng chiều với luật nợ (§6.14, *doanh thu tính ngày ghi nợ*): tiền về lúc nào không đổi được
      **ngày bán**.
    - **Nhập bù gõ lại TỪNG MÓN, kèm BÀN (ăn tại bàn) hoặc MANG ĐI, đúng như đã bán** (chủ quán chốt
      **2026-10-12**, trả lời **U-079** — nguyên văn: *"từ món kèm bàn và mang đi bán như nào nhập như
      thế"*). Menu đổi giá giữa ngày bán và ngày gõ thì lượt nhập bù tính **giá lúc bán trên giấy**
      (*lời chọn* của chủ repo trong câu hỏi có sẵn phương án, cùng ngày).
    - ⇒ *Cách đọc, không phải lời chủ quán nói thẳng:* hai lời chốt trên gộp lại thì **doanh thu
      của một ngày đã đối soát CÓ đổi về sau** — đúng một ca, và là ca này. Nên **một ngày còn lượt
      bán trên giấy chưa nhập là một ngày CHƯA đối soát xong**: dòng *"còn N lượt bán trên giấy chưa
      nhập"* ở trên không phải một lời chú thích, nó là **điều kiện** để ngưỡng **0đ** của §6.10 còn
      nghĩa. Nhập xong thì con số của ngày ấy đổi, và ai đó phải nhìn lại nó — **ai nhìn lại và lúc
      nào thì chưa chốt** (`docs/product/99-unknowns.md` **U-037**). Hệ quả cho `quality/invariants.md`
      **I-014** ghi ở `docs/decisions.md` **ADR-037**.
    - **Mất mạng mà hệ thống vẫn sống thì WEB NGỪNG NHẬN ĐƠN, và trên web có một dòng thông báo cho
      khách** (chủ quán chốt **2026-09-04**, trả lời **U-035** — nguyên văn: *"không cho đặt qua web
      cho đặt qua hotline và ghi giấy trực tiếp với pos, trên web có dòng thông báo"*). Khách muốn
      đặt thì **gọi hotline**; quán **ghi giấy trực tiếp cùng POS** như mọi ca ở mục này.
      Dòng thông báo ấy là *"Quán tạm chưa nhận đơn qua web. Bạn vui lòng gọi hotline 0382688666 để
      đặt."* — không nói lý do kỹ thuật cho khách (2026-10-21, chủ repo chọn trong hội thoại, `P4-10`.
      *Lời chọn:* câu là chữ Claude viết sẵn trong phương án *"Mời gọi hotline"*.)
      - Đây là **điều kiện thứ ba** để một đơn được tạo, đứng cạnh *trong giờ bán* và *chủ quán
        không bấm tạm dừng* (§6.8) — nay ở `quality/invariants.md` **I-008**. Nó khác hai điều kiện
        kia ở một chỗ: hai điều kiện kia do **người** bật, điều kiện này thì **không ai bấm được**,
        vì lúc quán mất mạng thì nút tạm dừng cũng nằm sau đúng đường mạng vừa mất.
      - **Ba kênh khách tự bấm cùng dừng**: `delivery`, `pickup` và `qr_table` (§2). ⇒ *Cách đọc:*
        chủ quán nói *"web"*; `qr_table` cũng là trang web khách mở trên điện thoại của họ, và khách
        ngồi bàn thì gọi nhân viên — đúng vế *"ghi giấy trực tiếp với POS"*. Hai kênh còn lại
        (`staff_pos`, `phone_preorder`) là **người của quán** nhập nên không dừng: mất mạng thì họ
        ghi giấy.
      - **Câu chữ của dòng thông báo chưa chốt** — chủ quán mới nói *có một dòng*, chưa đọc nội
        dung. Đừng tự viết một câu rồi coi là đã chốt (`CLAUDE.md` §3.5); hỏi khi dựng màn (pha 4).
      - **AI BẤM DỪNG: máy BÁO, POS QUYẾT — và đã dừng thì mở lại bằng NÚT** (chủ quán chốt
        **2026-09-16**, trả lời **U-043** — nguyên văn: *"hiên thông báo để pos quyết định nếu dừng
        cần có nut mở lại"*). Câu hỏi hỏi *mất tín hiệu **bao lâu** thì web ngừng nhận đơn*; lời đáp
        **bỏ chính giả định ấy**: không có con số cửa sổ nào, vì việc dừng không do đồng hồ quyết.
        Ba điều lời này chốt:
        1. thấy dấu hiệu mất kết nối thì hệ thống **hiện một thông báo** ở quầy — nó **báo**, không
           tự kết luận thay người;
        2. **POS** là người quyết ba kênh khách tự bấm có dừng hay không;
        3. đã dừng thì **mở lại là một nút người bấm** — **không** tự mở lại khi tín hiệu về.
        - ⇒ Vế *"web ngừng nhận đơn"* của lời chốt `U-035` (2026-09-04) giữ nguyên **cái gì xảy
          ra**; lời này chốt **ai bấm**, và câu trả lời là **người**, không phải cái đồng hồ. Cùng
          hình dạng *POS quyết theo tình hình thực tế* đã gặp ở §5.4 · §6.4 · §6.24.
        - **Ca quán mất mạng hẳn — chủ quán chốt 2026-09-25 (U-053):**
          “chủ quán dùng mạng 5g bấm tắt”. Chủ quán dùng 5G để bấm dừng ba
          kênh khách tự bấm. Luật mở lại bằng nút ở trên giữ nguyên.
        - **U-061 — chủ quán chốt 2026-09-27:** “follow `quality/invariants.md`
          I-008.” **Ba kênh khách tự bấm không được tạo đơn khi quán không
          nhìn thấy đơn mới, kể cả trước khi chủ quán kịp bấm tắt qua 5G.**
          Thao tác tay không thay điều kiện nhận đơn; hệ thống phải bảo vệ
          I-008 độc lập với việc chờ người bấm. Không tự chọn thời gian phát hiện.
      - **Máy làm sao biết quán đang mất kết nối** là **cơ chế**, không phải dữ kiện quán: nó thuộc
        `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6 bước **P1-08** và pha 3.
12. **Bốn ranh giới đã chốt — đây là quyết định, không phải chỗ trống chờ ai điền:**

    | Không làm | Vì sao |
    |---|---|
    | Kênh bán **thứ sáu** | §2 chốt đúng năm kênh |
    | Đơn tối thiểu, bậc phí ship | ship 0đ và không đơn tối thiểu là chốt |
    | Số tài khoản ngân hàng cứng trong sản phẩm | §1 chốt là nhập trong phần quản trị |
    | Món ngoài bảng giá §4.2 | thêm món là đổi phạm vi |

    Thêm bất kỳ thứ nào trong bốn thứ trên là **đổi phạm vi, quyền chủ quán**.

13. **Chỉ người đứng quầy được huỷ một đơn đã xác nhận** (chủ quán chốt 2026-08-30) — bấm trên máy POS ở quầy.
    Nhân viên ở bốn trạm còn lại (`trang_banh`, `gap_banh`, `canh`, `don_ban`) **không** huỷ được
    đơn, kể cả đơn của chính việc mình đang làm.
    **Quyền huỷ đơn đã xác nhận gắn với CHỖ ĐỨNG, không gắn với chức vụ** (chủ quán chốt 2026-08-30). Hai ca của
    chính chủ quán:

    | Chủ quán… | Huỷ đơn thế nào |
    |---|---|
    | **đang đứng quầy** | tự bấm — lúc đó chủ quán làm đúng việc của trạm `quay` (§3) |
    | **không đứng quầy** | **nhờ người đứng quầy bấm trên POS** — không có đường huỷ riêng nào khác |

    Chức vụ không mở thêm cửa huỷ đơn đã xác nhận. **Mọi lần huỷ sau xác nhận đều đi qua đúng một cửa: máy POS ở quầy**, nên
    lần huỷ nào cũng có đúng một người đứng tên.

    **Sửa đổi 2026-11-06, chủ repo:** riêng đơn còn *Chờ xác nhận*, chủ quán trên trang Vận hành
    có thể duyệt hoặc từ chối. Từ chối đơn chưa duyệt dùng cửa riêng; luật chỉ người đứng quầy
    **huỷ đơn đã xác nhận** ở trên vẫn giữ nguyên. Chủ quán được báo đơn mới trên trang Vận hành;
    một kết nối sống của trang này là dấu hiệu quán đang nhìn thấy đơn mới, cùng với kết nối quầy.
    Đây là cách triển khai T-308 của lời chủ repo *"chủ quán cũng cần nhận được và có quyền điều hành"*;
    không suy ra quyền thu hoặc hoàn tiền.

    **Khách ngồi bàn chỉ chọn món và đặt món trên điện thoại** (chủ repo trả lời trong hội thoại 2026-12-28, T-581; chưa có xác nhận lời đến từ chủ quán, đóng **U-167**). Nguyên văn: *"chọn đồ ăn đặt đồ nhưng có
    thông báo về là chờ khách ăn xong thì tới luót mình."* *Cách đọc của Claude, chưa được xác nhận:* không có nút *Xin bỏ món*, *Xin tính
    tiền*, khách gọi nhân viên; ô *gói mang về* là một phần của việc chọn món nên vẫn có. Vế *thông báo* là của khách mới ở bàn chưa trống
    (§6.25).

    Quyền này đi đôi với hai luật đã có: quầy hoặc chủ quán **duyệt** đơn (§6.2), còn quầy
    **quyết định hoàn tiền** (§6.4). Mỗi thao tác chạm tiền phải ghi người thực sự bấm để đối
    soát cuối ngày (§6.10) truy được về người đó.

14. **Khách không trả được thì quán CHO NỢ; đóng phiên trên POS phải ghi AI nợ và nợ BAO NHIÊU**
    (chủ quán chốt 2026-08-31, trả lời U-007). Đây là đường chính thức cho ca khách rời quán mà
    chưa trả tiền — không phải một ngoại lệ chờ ai đó nghĩ ra cách xử.
    - **Phiên vẫn được đóng.** Không có chuyện để phiên mở mãi chờ tiền: đóng phiên rồi dọn bàn
      thì bàn trở lại trống như mọi phiên khác (§6.1 vẫn đúng — bàn trống cần đóng phiên **và**
      dọn bàn). Nếu không cho nợ thì một bàn quỵt tiền sẽ khoá luôn cái bàn đó.
    - **Đóng phiên kiểu này bắt buộc ghi hai thứ: ai nợ, nợ bao nhiêu.** Thiếu một trong hai thì
      khoản nợ vô chủ, và đối soát cuối ngày (§6.10) sẽ thấy két thiếu tiền mà không ai truy được
      — đúng thứ luật *lệch 1 đồng cũng phải tìm ra lý do* cấm.
    - ⇒ **Ghi nợ phá tính ẩn danh của phiên bàn.** Bình thường phiên bàn ẩn danh theo số bàn (§2);
      ca này bắt buộc phải có một cái tên hoặc một cách gọi lại được. Đó là cái giá của việc cho
      nợ, chủ quán đã chấp nhận.
    - ⇒ **Một khoản nợ KHÔNG phải tiền đã thu.** Doanh thu trong ngày và tiền trong két lệch nhau
      đúng bằng tổng nợ ghi trong ngày; §6.9 và §6.10 phải đọc được con số đó, nếu không đối soát
      sẽ báo lệch mỗi lần có người nợ.
    - **Người nợ quay lại trả thì POS ghi nhận** (chủ quán chốt 2026-08-31, trả lời U-012) — cùng
      một cửa với mọi việc chạm tiền khác.
    - **Khách nợ được TRẢ DẦN từng phần** (chủ quán chốt 2026-09-30, trả lời U-063). Nguyên văn:
      *"có. pos sẽ ghi lại tổng số nợ và ngày giờ trả nợ với số tiền còn thiếu."* POS ghi **tổng số
      nợ**; mỗi lần khách trả, POS ghi **ngày giờ trả** và **số tiền còn thiếu** sau lần ấy. Ba
      gạch đầu dòng dưới đây đứng nguyên cho từng lần trả: doanh thu vẫn tính ngày ghi nợ, mỗi lần
      trả chỉ là tiền về, và két ngày nào thừa đúng bằng số nợ cũ thu được ngày ấy.
    - **Doanh thu tính vào NGÀY GHI NỢ, không phải ngày thu được tiền** (chủ quán chốt
      2026-08-31, trả lời U-012). Bữa ăn bán ngày nào thì doanh thu ngày ấy; lần trả sau chỉ là
      tiền về, không phải một lần bán mới.
    - ⇒ **Đối soát lệch ở HAI ngày khác nhau, và cả hai đều phải có tên**: ngày ghi nợ, két
      **thiếu** đúng bằng tổng nợ ghi trong ngày; ngày người ta trả, két **thừa** đúng bằng tổng
      nợ cũ thu được hôm đó, trong khi doanh thu hôm đó không tăng. Bảng đối soát (§6.10) phải bày
      **cả hai** dòng, nếu không thì đúng luật *lệch một đồng cũng phải tìm ra lý do* sẽ báo động
      giả mỗi lần có người nợ hoặc trả nợ.
    - ⇒ **Một lần trả nợ không bao giờ được ghi thành một khoản bán mới.** Ghi thành khoản bán là
      **tính doanh thu hai lần** cho cùng một bữa ăn — lỗi tiền nặng hơn cả việc quên thu.
    - **Đơn mang đi, giao tận nơi và đặt trước qua điện thoại cũng được NỢ, và khoản nợ ấy phải có
      GHI CHÚ để chủ quán biết** (chủ quán chốt 2026-10-09, đóng `U-076`). Nguyên văn: *"giao tận
      nới và cho nợ nhưng cần note lại để chủ quán biết"*; chủ repo chuyển thêm lời chọn trong câu
      hỏi có sẵn phương án: *cả mang đi đều được* — mọi đơn không ngồi bàn, kể cả khách tới quầy
      lấy. **Người đi giao được ghi nợ ngay tại chỗ khách.** Mọi vế ở trên đứng nguyên cho khoản
      nợ của đơn lẻ: ghi ai nợ và nợ bao nhiêu, doanh thu tính ngày ghi nợ, trả dần được. Lời không
      nói ghi chú ấy gồm gì ngoài việc để chủ quán biết.
15. **Khách đang ngồi bàn gọi thêm suất để ĐEM VỀ thì suất ấy thuộc PHIÊN BÀN, kèm note "đem về"**
    (chủ quán chốt 2026-08-31, trả lời U-010). Không mở đơn `pickup` hay `delivery` nào cho nó —
    chủ quán chọn đường này vì *"thế này quản lý đơn giản hơn"*.
    - Suất ấy vào **một** hoá đơn của bàn (§6.1) và tính vào nguồn **phiên bàn** của báo cáo doanh
      thu, không tính vào nguồn đơn lẻ (§6.9).
    - **Note "đem về" phải rõ ràng** — chủ quán nhấn đúng chữ này. Bếp và người bưng phải đọc ra
      ngay suất nào ăn tại chỗ, suất nào gói lại.
    - Luật này **không** mở đường ngược lại: một đơn `delivery`, `pickup` hay `phone_preorder` vẫn
      không bao giờ nối được vào phiên bàn (§2, §5.2).
16. **Ghép bàn: nhiều bàn ghép lại là MỘT phiên và MỘT hoá đơn** (chủ quán chốt 2026-08-31, trả
    lời U-006). Ghép bàn là chuyện có thật ở quán, không phải ca hiếm — quán có nhiều bàn (**15**,
    §1 — con số đổi 2026-09-06, xem §1) và nhóm đông thì ngồi tràn sang bàn bên.
    - **Một phiên phục vụ được nhiều bàn.** Đây là chỗ luật cũ phải đọc lại: câu đúng không phải
      *"một bàn một phiên"* mà là **"một bàn thuộc nhiều nhất một phiên chưa thanh toán"**. Một
      phiên gắn **một hoặc nhiều** bàn; một bàn thì không bao giờ nằm trong hai phiên còn mở.
    - **Mọi lượt gọi từ bất kỳ bàn nào trong nhóm đều vào cùng phiên ấy**, bằng bất kỳ tổ hợp nào
      của `qr_table` và `staff_pos`. Khách ngồi bàn 4 quét QR trên bàn 4, khách ngồi bàn 5 quét QR
      trên bàn 5 — vẫn **một** hoá đơn. Đây là §6.1 nới ra cho nhóm bàn, không phải luật mới chống
      lại nó: tách nhóm ghép thành hai hoá đơn cũng là **thu thiếu tiền** theo đúng nghĩa cũ.
    - **Bàn trở lại trống theo TỪNG bàn.** Phiên đóng là điều kiện chung cho cả nhóm, nhưng dọn
      bàn thì dọn từng cái: bàn 4 trống khi phiên đã đóng **và** bàn 4 đã được dọn, không phụ
      thuộc bàn 5 dọn xong chưa (§6.1 giữ nguyên hai điều kiện).
    - **Việc xuống bếp vẫn ghi bàn nào gọi**, không ghi "nhóm" — người bưng cần biết bưng tới chỗ
      nào (§5.3, §5.4). Ghép là chuyện của **tiền**, không phải chuyện của bếp.
    - **Người đứng quầy bấm ghép, trên POS** (chủ quán chốt 2026-08-31, trả lời U-013). Cùng một
      cửa với duyệt đơn (§6.2), huỷ đơn (§6.13), hoàn tiền (§6.4) và ghi nợ (§6.14) — mọi việc
      chạm tiền đi qua đúng một máy, nên truy được về một người khi đối soát (§6.10).
    - **CHỈ ghép được khi bàn kia còn TRỐNG. Bàn đang có phiên mở thì KHÔNG ghép được**
      (chủ quán chốt 2026-08-31, trả lời U-013). Đây là **ranh giới**, không phải hạn chế kỹ
      thuật chờ ai gỡ.
    - ⇒ **Ghép bàn là NỚI một phiên đang mở sang một bàn trống, không bao giờ là GỘP hai hoá
      đơn.** Hai việc nghe giống nhau nhưng khác hẳn: nới thì chưa có đồng nào của bàn kia phải
      dời chỗ; gộp thì phải trộn tiền của hai hoá đơn đã có. Chủ quán chọn đường thứ nhất và
      đóng đường thứ hai.
    - ⇒ **Hai nhóm đã ngồi hai bàn riêng, mỗi bàn một phiên, thì trả HAI hoá đơn** — kể cả khi
      họ quen nhau và xin gộp. Muốn một hoá đơn thì phải ghép **trước khi** bàn thứ hai được mở
      phiên. Đây là hệ quả trực tiếp của luật trên, không phải luật thêm.
    - ⇒ Luật này giữ nguyên vẹn *"một bàn thuộc nhiều nhất một phiên chưa thanh toán"* ở gạch đầu
      dòng thứ nhất: bàn được ghép vào đang **trống**, tức chưa thuộc phiên nào.
    - **Khách xin đổi bàn thì quán huỷ bàn cũ, khách quét mã ở bàn mới** (chủ repo trả lời trong hội thoại 2026-12-28, T-581; chưa có xác nhận lời đến từ chủ quán). Nguyên văn: *"quán huỷ bàn cũ để khách quét bàn mới."*
      ⇒ Hoá đơn không đi theo khách, bàn mới là phiên mới.
      Món **đã ra** ở bàn cũ thì **thu ngay rồi mới huỷ bàn cũ** (chủ repo nhận đề xuất trong hội thoại cùng ngày, T-584, đóng **U-168**; chưa có xác nhận lời đến
      từ chủ quán). Nguyên văn: *"chọn theo đề xuất hết, làm backlog để dựng trang thật"*.

17. **Chủ quán sửa GIÁ được ngay giữa giờ bán; sửa THÀNH PHẦN một suất thì phải chờ hết buổi**
    (chủ quán chốt 2026-09-01). Ba câu hỏi, một lần trả lời, ra **hai** luật khác nhau — đây là chỗ
    dễ nhớ nhầm thành một.
    - **Ba chiều tiền sửa lúc nào cũng được.** Giá một thành phần (§4.2), mức phụ thu nhân, mức phụ
      thu lượng nhân (§4.4): chủ quán **không phải chờ đến hết buổi**, sửa giữa giờ bán 06:00–11:00
      (§1) cũng được. Hiệu lực tính từ **lúc chủ quán lưu**, không có lịch hẹn giờ.
    - **Chiều thứ tư phải chờ.** Đổi **thành phần của một suất bán** (§4.5 — combo gồm mấy cái
      bánh, suất giò gồm những gì) **chỉ làm sau khi hết buổi bán**, không làm giữa giờ bán.
    - **Lượt gọi nào tính giá của lượt ấy.** Một phiên bàn đang mở vắt qua mốc đổi giá thì lượt gọi
      **trước** mốc giữ giá cũ, lượt gọi **sau** mốc áp giá mới ⇒ **một hoá đơn mang hai mức giá
      cho cùng một món**, và chủ quán **chấp nhận** điều đó. Đây không phải lỗi tính tiền: §6.1 vẫn
      nguyên vẹn — một phiên, một hoá đơn — chỉ có điều tổng của nó cộng từ những lượt gọi có giá
      khác nhau.
    - ⇒ **Ranh giới là thời điểm tạo một LƯỢT GỌI**, không phải lúc mở phiên và cũng không phải lúc
      thanh toán. Khoá giá theo lúc mở phiên là **sai** với lời chốt này; tính lại cả phiên theo giá
      mới lúc thanh toán còn sai nặng hơn — đó là sửa tiền của một thứ khách đã ăn xong.
    - ⇒ **Đối soát cuối ngày (§6.10) phải đọc được chuyện này.** Ngày nào chủ quán đổi giá giữa buổi
      thì trong ngày ấy cùng một món có hai giá đúng, và cả hai đều đúng. Coi đó là lệch rồi đi tìm
      lý do là báo động giả — nhưng *lệch 1 đồng cũng phải tìm ra lý do* vẫn nguyên: lý do ở đây có
      tên, là lần đổi giá lúc mấy giờ.
    - *Cách đọc, không phải lời chủ quán nói thẳng:* hai chiều xử khác nhau vì chúng hỏng khác nhau.
      Đổi giá chỉ đổi **số tiền** của đơn sau đó; đổi thành phần đổi **thứ bếp phải làm ra**, mà
      bếp thì đang làm theo **mẻ** (§5.4) — sửa giữa chừng là hai suất cùng tên, cách nhau mười
      phút, trong quán có ruột khác nhau. Máy chữa được cái thứ nhất, không chữa được cái thứ hai.
    - *Cách đọc theo §1, không phải lời chủ quán nói thẳng:* **"hết buổi" là sau 11:00** — quán bán
      đúng một buổi mỗi ngày nên hết buổi và hết ngày bán là một. Quán mở thêm buổi thứ hai thì
      phải hỏi lại câu này.
    - **Máy chỉ NHẮC MỘT CÂU, không chặn** (chủ quán chốt 2026-09-01, trả lời U-018). Chủ quán bấm
      sửa thành phần lúc 9h sáng thì máy nói ra rằng đang trong giờ bán và luật là chờ hết buổi —
      rồi **vẫn cho lưu** nếu chủ quán muốn thế. Đây là **quyết định**, không phải chỗ chưa làm
      xong: chủ quán giữ quyền tự phá luật của chính mình.
    - ⇒ **Luật "chờ hết buổi" là luật cho NGƯỜI, không phải hàng rào của máy.** Hệ quả phải nói
      thẳng: trong quán vẫn có thể có một ngày mà thành phần suất đổi lúc 9h sáng. Tài liệu nào
      viết như thể máy bảo đảm điều đó không xảy ra là **sai**.
    - ⇒ *Cách đọc, không phải lời chủ quán nói thẳng:* vì máy không chặn, **lần lưu ấy phải để lại
      vết** — đổi cái gì, lúc mấy giờ, ai bấm. Đây không phải luật mới mà là hai luật đã có cộng
      lại: đổi thành phần là đổi **tiền** của suất (§4.6 luật 1), và mọi thao tác chạm tiền đều
      phải truy ngược được cho đối soát cuối ngày (§6.10). Không có vết thì lời nhắc chỉ là một
      hộp thoại bấm cho qua.

18. **Một lần thu tiền chia được làm nhiều phương thức, và POS ghi số tiền của TỪNG phần** (chủ
    quán chốt 2026-09-01, trả lời U-020). Khách trả một phần tiền mặt, một phần chuyển khoản thì
    quán **nhận cả hai** — *"POS xác nhận thông tin bao nhiêu chuyển khoản, bao nhiêu tiền mặt"*.
    - **Vẫn đúng hai phương thức (§1), không có phương thức thứ ba.** Luật này không thêm cách trả
      nào; nó nói rằng **một lần thu** không bị buộc phải nằm gọn trong một phương thức.
    - **Tổng các phần đã thu = số tiền phải trả.** Thiếu thì đó là **nợ** và xử theo §6.14 (ghi ai
      nợ, nợ bao nhiêu); không có ca nào tổng các phần lớn hơn số phải trả.
    - **Mỗi phần mang đúng một phương thức, và số tiền của từng phần phải ghi riêng.** Ghi gộp
      thành một con số tổng là làm hỏng đối soát cuối ngày: §6.10 so **phần tiền mặt với két** và
      **phần chuyển khoản với tin nhắn báo có**, nên một lần thu không tách được thì không xếp vào
      nguồn nào.
    - **Người xác nhận không đổi:** vẫn là người bấm ở POS theo §6.3 — người đứng quầy, hoặc người
      đi giao với đơn giao tận nơi (§6.7). Chia phương thức không mở thêm cửa nào.
    - *Cách đọc, không phải lời chủ quán nói thẳng:* chữ **hoặc** trong *"tiền mặt hoặc VietQR"* ở
      §1 và §6.3 mô tả **lựa chọn của khách**, không phải một ràng buộc rằng mỗi lần thu chỉ được
      một phương thức. Tài liệu nào đọc chữ *hoặc* ấy thành luật loại trừ là **sai** — đó đúng là
      chỗ `docs/product.md` §4.6 viết sai trong ngày 2026-09-01 trước khi có lời chốt này.

19. **Đơn đã xác nhận thì SỬA được, và sửa trên POS** (chủ quán chốt 2026-09-01, trả lời một nửa
    U-022). Câu hỏi là *"khách đổi ý thì quán sửa đơn ấy, hay huỷ rồi tạo lại"*; chủ quán trả lời
    **"pos sửa đơn"**. Vậy đường chính thức là **sửa**, không phải huỷ-rồi-tạo-lại, và nó đi qua
    đúng cái cửa mọi việc chạm tiền đã đi qua: **máy POS ở quầy** (§6.13).
    - **Sửa là đổi NỘI DUNG đơn, không phải đẩy đơn sang một trạng thái khác.** Đơn đang ở đâu thì
      vẫn ở đó; cái đổi là món, số suất hoặc tuỳ chọn (`docs/product/0-ba/ban-hang/05-vong-doi.md` §5.2).
    - **Sửa được ở BẤT KỲ trạng thái nào, và POS quyết theo tình hình thực tế** (chủ quán chốt
      2026-09-02, trả lời nốt U-022): *"quán đang ở trạng thái nào cũng sửa được. POS sẽ quyết định
      dựa trên tình hình thực tế."* **Không có mốc trạng thái cứng** — không có ranh giới kiểu
      *"bếp đã tráng rồi thì thôi"*. Đơn đã `Hoàn thành` cũng nằm trong chữ *bất kỳ*.
    - ⇒ **Luật này cùng họ với §6.4 (hoàn tiền) và với đường lùi một mẻ (§5.4).** Ba chỗ, một kiểu:
      chủ quán **không** dựng hàng rào cho máy, mà giao quyết định cho **người đứng quầy** nhìn ca
      thật. Tài liệu nào biến nó thành một bảng điều kiện là hiểu ngược lời chốt.
    - ⇒ **Vì không có luật cứng nên mọi lần sửa phải để lại vết** — sửa đơn nào, đổi gì, lúc mấy
      giờ, ai bấm. Đây là §6.10 áp vào, không phải luật mới: sửa đơn **chạm tiền**.
    - **Vế HUỶ nay cũng đã chốt: HUỶ ĐƯỢC, kể cả đơn đã `Hoàn thành`, và POS quyết** (chủ quán
      chốt 2026-09-02, trả lời U-027): *"có thể huỷ được, để POS quyết định trong thực tế."* ⇒ Bảng
      vòng đời đơn có thêm dòng `Hoàn thành → Huỷ` (`docs/product/0-ba/ban-hang/05-vong-doi.md` §5.2), và ca ấy **rời** danh
      sách chuyển tiếp bị từ chối (§5.6).
    - ⇒ **Sửa và huỷ nay CÙNG một luật: không có mốc trạng thái nào chặn, POS quyết từng ca.** Hỏi
      hai lần, hai ngày, ra cùng một câu trả lời — đó là **luật**, không phải hai lời chốt rời.
    - ⇒ **Huỷ một đơn đã `Hoàn thành` gần như luôn kéo theo tiền**: hàng đã tới tay khách và tiền
      có thể đã thu, nên lần huỷ ấy đi kèm **hoàn tiền** theo §6.4 — quầy quyết từng ca, để lại
      vết, và khoản hoàn rơi vào **ngày hoàn**. Huỷ không phải đường vòng tránh §6.4.
    - ⇒ *Cách đọc, không phải lời chủ quán nói thẳng:* sửa một đơn **đã `Hoàn thành`** thì tiền đã
      có thể thu xong rồi, nên lần sửa ấy kéo theo một khoản chênh — thu thêm, hoặc **hoàn** theo
      §6.4 (và khoản hoàn rơi vào **ngày hoàn**). Sửa không phải là một đường vòng tránh §6.4.
    - ⇒ *Cách đọc, không phải lời chủ quán nói thẳng:* sửa một đơn **đã nổ việc xuống bếp** thì việc
      ở các trạm phải nổ lại theo nội dung mới (§5.3), và một suất bếp đã làm ra theo nội dung cũ
      không tự biến mất. Đây là lý do vế *"sửa được tới trạng thái nào"* không phải chuyện nhỏ —
      nó là ranh giới giữa *sửa* và *làm lại*.
    - ⇒ *Cách đọc, không phải lời chủ quán nói thẳng:* sửa đơn **chạm tiền**, nên nó thuộc luật
      §6.10 và phải để lại vết như mọi thao tác chạm tiền khác. Và nó đụng mốc khoá giá ở §6.17
      (*giá khoá theo từng lượt gọi*).
    - **Một dòng vừa sửa lấy GIÁ ĐANG HIỆU LỰC LÚC SỬA** (chủ quán chốt 2026-09-02, trả lời U-026).
      Không giữ giá cũ của lượt gọi: dòng nào bị sửa thì **mốc khoá giá của chính dòng ấy được đặt
      lại** về thời điểm sửa.
    - **Bớt suất không phải đổi món** (chủ repo giao `VDB-12` 2026-12-30: *"Giá đã chụp của dòng còn lại và đơn đã kết thúc giữ nguyên"*). Khách bỏ vài suất của một
      dòng thì phần còn lại giữ giá lúc gọi; mốc khoá giá chỉ đặt lại khi khách đổi sang thứ khác. Chủ repo nhận lại điều này cùng ngày,
      trong hội thoại: *"làm theo đề xuất của bạn"* (đóng `U-179`). Cùng câu ấy chốt **combo chỉ bỏ nguyên suất**, không bỏ một phần; các combo trong cùng một dòng chọn khác nhau thì bỏ cả dòng rồi gọi lại
      phần khách vẫn lấy. Lời là của chủ repo, chưa có xác nhận lời đến từ chủ quán.
    - ⇒ **Đây là NGOẠI LỆ có chủ ý của §6.17, không phải mâu thuẫn.** §6.17 nói *lượt gọi nào tính
      giá của lượt ấy* — luật ấy trả lời câu *"chủ quán đổi giá thì đơn cũ có bị kéo theo không?"*
      và câu trả lời vẫn là **không**: một lần đổi giá **không bao giờ** tự với ngược vào dòng cũ.
      Cái đặt lại mốc ở đây là **một thao tác cố ý của người đứng quầy** trên đúng dòng đó, không
      phải lần đổi giá. Hai chuyện khác nhau, đừng nhớ nhầm thành một.
    - ⇒ **Sửa một dòng là ĐỊNH GIÁ LẠI dòng ấy.** Hệ quả phải nói thẳng vì nó chạm tiền của khách:
      khách đổi sang món đắt hơn thì trả giá **mới**; và nếu chủ quán vừa đổi giá giữa buổi, một
      dòng sửa sau mốc ấy sẽ **đắt hơn hoặc rẻ hơn** chính nó lúc mới gọi, dù khách không đổi món.
    - ⇒ **Vết của lần sửa phải ghi cả GIÁ CŨ và GIÁ MỚI**, không chỉ ghi "đã sửa". Đối soát cuối
      ngày ngưỡng **0đ** (§6.10) chỉ giải thích được chỗ lệch nếu đọc được dòng nào đổi giá lúc
      mấy giờ; đây là §6.10 áp vào, không phải luật mới. **Hình dạng đầy đủ của cái vết ấy nay ở
      §6.22** — bản trước, bản sau, lý do, người sửa (`quality/invariants.md` I-018).

20. **Món hết sau khi khách đã chọn: POS làm việc với khách, quyết định ra tại lúc thoả thuận xong**
    (chủ quán chốt 2026-09-02). Không có luật cứng kiểu *"tự động thay thế"* hay *"tự động huỷ"*:
    người đứng quầy gọi khách, bàn với khách, và **kết quả là cái hai bên thống nhất tại thời điểm
    đó** — đổi sang thứ khác, bỏ phần thiếu, hay huỷ cả đơn.
    - **Quy mô của ca này lớn hơn tên gọi của nó.** Mọi suất bán đều kèm bánh cuốn (§4.5), nên
      **hết bánh là hết gần như mọi món** — không phải một dòng menu tắt đèn mà phần lớn thực đơn
      tắt cùng lúc. Lời chốt này vì thế áp cho **nhiều bàn một lúc**, không phải một đơn lẻ.
    - **Đường đã có cho đơn CHƯA vào là nút tạm dừng nhận đơn của chủ quán (§6.8).** Hai việc khác
      nhau và phải làm cả hai: §6.8 chặn đơn **mới**, quy tắc này xử những đơn **đã nhận rồi**.
    - ⇒ **Huỷ hoặc bớt món ở đây kéo theo tiền**: đơn đã trả trước thì sinh việc hoàn, xử theo
      §6.4; đơn chưa trả thì chỉ bớt số phải trả. Không có ca nào quán giữ tiền của phần không giao.
21. **Khách nói đã chuyển khoản mà quầy chưa thấy tin nhắn báo có: POS thảo luận với khách và quyết
    ngay lúc đó** (chủ quán chốt 2026-09-02). Không có luật cứng *"phải giữ khách lại chờ"* và cũng
    không có luật *"cứ cho đi"* — người đứng quầy nhìn ca thật rồi quyết.
    - **Vì sao ca này có thật:** VietQR của quán là mã **tĩnh** (§1), nên **máy không bao giờ tự
      biết tiền đã về**; câu *"đã nhận tiền"* chỉ do người bấm ở POS tạo ra (§6.3). Khoảng chênh
      giữa lúc khách bấm chuyển và lúc tin nhắn tới là khoảng có thật, ngày nào cũng gặp.
    - **Hai đường ra đều đã có sẵn, không cần đẻ trạng thái mới:** quầy tin và cho đi ⇒ ghi **nợ**
      theo §6.14 (ai nợ, bao nhiêu), xoá nợ khi tin nhắn tới; hoặc quầy chờ tin nhắn rồi mới đóng
      phiên theo §6.3. Chọn đường nào là quyết định của người đứng quầy tại ca đó.
    - ⇒ **Dù chọn đường nào cũng không được ghi là "đã thu tiền mặt"** — phần chuyển khoản đối
      chiếu bằng **tin nhắn báo có**, phần tiền mặt đối chiếu bằng **két**, và §6.10 cấm cộng gộp
      hai nguồn. Ghi nhầm nguồn là làm hỏng đúng cái ngưỡng 0đ.
22. **Sửa cái sai bằng CẬP NHẬT, không bằng hoàn tác — và mỗi lần cập nhật giữ BẢN TRƯỚC, BẢN SAU,
    LÝ DO và NGƯỜI SỬA** (chủ quán chốt 2026-09-02). Ngoài đúng một ca đã có đường lùi — bấm nhầm
    *"đã làm xong"* một mẻ (§5.4) — **không thao tác nào có nút hoàn tác**: duyệt nhầm một đơn, huỷ
    nhầm, đóng phiên nhầm đều **không** quay ngược được. Thay vào đó có **nút cập nhật**, và lần
    cập nhật ấy phải để lại một bản ghi đọc được về sau.
    - **Bốn thứ một bản ghi phải trả lời:** **trước** khi sửa là thế nào · **sau** khi sửa là thế
      nào · **lý do** · **ai sửa**. Chủ quán nói thẳng mục đích: *"để đối chiếu"* — nên bản ghi này
      phục vụ §6.10, không phải một tính năng lịch sử cho vui.
    - **"Bản copy trước và sau" là nguyên văn, và nó mạnh hơn một dòng log.** Ghi *"đã sửa đơn 12"*
      là **chưa đủ**: phải dựng lại được đơn 12 **trước** lúc sửa và **sau** lúc sửa. Đây là chỗ
      một bản ghi kiểu *"ai làm gì lúc mấy giờ"* thường thiếu, và thiếu đúng thứ để đối chiếu.
    - **Luật này áp cho cả ca HAI NGƯỜI CÙNG THAO TÁC trên một bàn** (chủ quán chốt cùng lúc):
      người bấm **sau thắng**, nhưng lần ghi đè ấy vẫn phải **note ai là người sửa** và giữ bản
      trước — nếu không thì một lượt gọi bị đè mất sẽ không ai truy ra, và đó là **thu thiếu tiền**
      đúng nghĩa §6.1.
    - ⇒ **Quan hệ với §6.10 và §6.4:** đây là điều kiện để *lệch 1 đồng cũng tìm ra lý do* chạy
      được ở những ca **không phải lỗi cộng trừ** mà là **có người sửa tay**. Hoàn tiền (§6.4) và
      sửa đơn (§6.19) đã có luật *"để lại vết"*; quy tắc này nói **vết ấy gồm những gì**.
    - *Cách đọc, không phải lời chủ quán nói thẳng:* chữ **lý do** chủ quán nêu ở ca *nút cập nhật*
      (thao tác nhầm); áp nó cho **mọi** lần cập nhật — kể cả lần sửa đơn theo yêu cầu khách — là
      **suy ra**, không phải lời chốt. Suy thế vì không có cách nào phân biệt lúc ghi: một lần sửa
      đơn và một lần sửa vì bấm nhầm nhìn giống hệt nhau trong bản ghi, và cái phân biệt chúng
      **chính là** ô lý do. Chủ quán nói khác đi thì sửa lại chỗ này.

23. **Một ngày quán bán ĐÚNG MỘT BUỔI — buổi sáng — và quán KHÔNG có khái niệm "mở ca / đóng ca"**
    (chủ quán chốt 2026-09-04, trả lời `A1` và `A2`). Nguyên văn: *"quán chỉ bán buổi sáng"* và
    *"cứ đến giờ là bán rồi tối đếm tiền"*.
    - **Không có biến cố nào để bấm.** Không ai bấm *mở*, không ai bấm *đóng*. Cửa sổ giờ ở §1 —
      **06:00 – 11:00, tất cả các ngày** — là mốc duy nhất quán có, và nó là một hằng số trên đồng
      hồ chứ không phải một việc ai đó làm.
    - **Việc đếm tiền xảy ra BUỔI TỐI**, cách giờ bán nhiều tiếng. Khớp với §6.10, vốn đã viết
      *"mỗi tối đối chiếu"* — hai câu nói cùng một việc, không phải hai việc.
    - ⇒ **Mốc gom tiền là NGÀY BÁN, không phải một ca.** Định nghĩa *một ngày bán* cho phép cộng
      tiền là của pha 1 (`docs/product/1-system-design/02-thoi-gian-ngay-ban.md`); quy tắc này chỉ
      nói rằng ở quán **không có** một mốc vận hành nào nhỏ hơn nó. Xem `docs/decisions.md`
      **ADR-038**.
    - *Cách đọc, không phải lời chủ quán nói thẳng:* chủ quán nói *"chỉ bán buổi sáng"*; đọc cửa sổ
      **06:00–11:00** của §1 **chính là** một buổi ấy là **suy ra** — §7.2 **S-7**. Chủ quán nói
      khác đi thì sửa lại chỗ này.

24. **Thứ tự bưng do NGƯỜI ĐỨNG QUẦY quyết trên POS; luật cơ sở là ai tới trước ăn trước, và ưu
    tiên khách vội là ngoại lệ do người quyết từng ca** (chủ quán chốt 2026-09-04, trả lời `A5` và
    `A6`). Nguyên văn: *"pos quyết định. nhưng cơ bản là ai tới trước ăn trước"* và *"đôi khi ưu
    tiên cho khách vội"*.
    - **Máy KHÔNG tự xếp thứ tự bưng thay người.** Nó bày ra cái đang có; ai được bưng trước là
      quyết định của người đứng quầy. Cùng lối nghĩ với *"máy không gom, người gom"* (§5.4).
    - **Luật cơ sở là thời điểm khách tới**, không phải thời điểm món chín. Quy tắc này **không**
      mâu thuẫn với §5.4 (*bếp làm theo mẻ*): mẻ quyết **cái gì chín trước**, quy tắc này quyết
      **bưng cho ai trước**. Hai câu hỏi khác nhau, và chỉ câu thứ hai có ưu tiên của con người.
    - **Ngoại lệ có thật và có tên: khách vội.** Nó là *đôi khi*, không phải luôn — nên nó là một
      quyết định người, không phải một luật máy chạy được.
    - *Cách đọc, không phải lời chủ quán nói thẳng:* một lần ưu tiên là đúng hình dạng mà §6.22 và
      §6.4 đã gọi tên — *chỗ nào người quyết từng ca thay cho luật cứng, chỗ đó phải truy ngược
      được*. Áp luật để-lại-vết ấy cho lần đảo thứ tự bưng là **suy ra**, không phải lời chốt.
      Chủ quán chưa được hỏi câu này.
    - **Khách cũ gọi thêm được trước khách mới** (chủ repo trả lời trong hội thoại 2026-12-28, T-581; chưa có xác nhận lời đến từ chủ quán, đóng **U-166**). Nguyên văn: *"khách gọi thêm."* *Cách đọc của Claude, chưa được
      xác nhận:* hàng chờ xếp theo **giờ khách tới**, không theo giờ gửi từng lượt; khách tới trước mà chưa có gì vẫn đứng trước lượt gọi thêm
      của người tới sau. Đơn gấp vẫn đứng đầu, người đứng quầy vẫn là người chọn. Số *lượt trước bạn* trên điện thoại khách đang đếm theo giờ
      gửi (ADR-148 điểm 3), phải đổi theo khi dựng.
    - **Lượt 2026-12-10 — trang theo dõi đơn khách** (chủ repo trả lời trong hội thoại, `DKL-01` ở
      `work/backlog_done/backlog-don-khach-luot.md`; lời của chủ repo, chưa có xác nhận lời đến từ chủ quán). Ba câu, nguyên văn:
      - **Đơn web bị từ chối hay huỷ:** *"hãy nói cảm ơn khách hàng. và thống báo lại cho pos và chủ quản 1 trong 2 sẽ
        gọi điện để làm việc với với khách."* ⇒ trang của khách **cảm ơn** khách; **người đứng quầy và chủ quán** được
        báo, và **một trong hai người gọi điện** cho khách. Câu cũ của bản thiết kế *"Bạn chưa phải trả tiền cho đơn
        này"* không có trong lời. Chỗ hở: báo qua đâu, báo cho ca nào — **U-137**.
      - **Thứ tự cho đơn web:** *"ai tới trước ăn trước cơ bản là như thế nhưng sẽ có những đơn urgen hoặc khách bận
        chưa lấy dc ngay hãy làm fundtion cho 2 trường hợ trên."* ⇒ luật cơ sở ở trên **áp cả cho đơn web** (giao tận
        nơi, đến lấy), không chỉ khách đã ngồi bàn; và máy cần **hai chức năng mới**: đơn **gấp** (*urgent*) và đơn
        **khách bận chưa lấy được ngay**. Chỗ hở: ai đánh dấu gấp, gấp đứng trước đến đâu — **U-135**; đơn khách bận thì
        máy làm gì — **U-136**.
      - **Đơn đặt trước cho ngày khác** (§6.26): *"ghi lượt đầu tiên và có nhắc về thời gian hoặc có thể khi khách đặt
        trước nhưng lấy muộn khi khách đến sẽ chuyển đơn thành urgen và dc ưu tiên làm trước."* ⇒ đơn đặt trước được
        ghi là **lượt đầu tiên** của ngày nó thuộc về, kèm **lời nhắc giờ**; khách đặt trước mà tới lấy **muộn** thì khi
        khách tới, đơn **chuyển thành gấp** và được làm trước.
      - *Suy ra của Claude, chưa ai xác nhận* (**F-004**): *"urgen"* là cùng ý với *khách vội* ở trên, nay thành một dấu
        trên đơn thay cho việc người đứng quầy nhớ; *"hoặc"* ở câu thứ ba đọc là **cả hai** vế cùng áp. Câu *"máy KHÔNG
        tự xếp thứ tự bưng thay người"* ở trên **chưa** bị lời này sửa: dấu gấp vẫn có thể do người bấm — xem U-135 trước
        khi thiết kế. Thiết kế chức năng gấp · khách bận là task **T-442** (`work/backlog.md`), mức L3, ADR trước code.
      - **Lượt hai cùng ngày** (đóng `U-135` · `U-136` · `U-137`; chủ repo chọn trong câu hỏi có sẵn phương án do Claude
        viết, T-444): **đơn gấp do người đứng quầy hoặc chủ quán bấm** — khách không tự chọn; máy tự chuyển thành gấp chỉ ở
        ca khách đặt trước tới lấy muộn (câu thứ ba ở trên). **Đơn gấp đứng đầu hàng, và số *lượt trước bạn* của khách khác
        đếm cả đơn gấp.** **Đơn khách bận được tạm gác tới giờ hẹn**: đơn ghi *lấy lúc …*, không tính vào lượt của người
        khác cho tới gần giờ ấy rồi mới vào hàng. **Đơn web bị từ chối hay huỷ vào danh sách *Cần gọi lại* ở trang Vận
        hành**, kèm số điện thoại khách; ai gọi xong bấm *Đã gọi*, máy ghi người gọi và giờ gọi.
        ⇒ Câu *máy KHÔNG tự xếp thứ tự bưng thay người* ở trên vẫn đứng: dấu gấp là **người** bấm, máy chỉ bày thứ tự theo
        dấu ấy. *Chưa có lời, đừng tự điền:* *gần giờ hẹn* là bao nhiêu phút; ai ghi giờ hẹn (khách khi đặt hay người đứng
        quầy); *tới lấy muộn* tính từ mốc nào; danh sách *Cần gọi lại* gồm cả đơn khách tự huỷ hay chỉ đơn quán từ chối.
      - **Lượt ba cùng ngày** (chủ repo chọn trong câu hỏi có sẵn phương án do Claude viết, khi duyệt thiết kế `T-442` —
        `docs/decisions.md` **ADR-158**): đơn khách bận được giữ tới **20 phút trước giờ hẹn**, như đơn hotline đặt trước
        (`U-077`); khi tới lúc ấy, đơn vào hàng **theo giờ đặt** — đứng trước những người đặt sau nó; dấu gấp bấm nhầm thì
        **bỏ được**, máy ghi ai bấm, ai bỏ, lúc nào. *Suy ra của Claude* (ADR-158 điểm 5): *tới lấy muộn* là đã qua giờ hẹn mà
        chưa trao; máy không biết khách đã tới, nên người đứng quầy bấm *Khách tới — làm gấp*, máy không tự gấp.
      - **Lượt bốn** (2026-12-11, chủ repo chọn trong câu hỏi có sẵn phương án do Claude viết, khi thiết kế `T-445` —
        `docs/decisions.md` **ADR-159**). Dữ kiện đặt trước câu hỏi: khách không có cửa tự huỷ đơn (§6.13), nên mọi đơn web
        bị bỏ là do quầy hoặc chủ quán. Lời: danh sách *Cần gọi lại* gồm **mọi đơn web quán bỏ** — đơn giao tận nơi và đến
        lấy, cả đơn **bị từ chối lúc chờ duyệt** lẫn đơn **đã nhận rồi bị huỷ**; một mục **chỉ rời danh sách khi có người
        bấm *Đã gọi***, chưa ai gọi thì nằm đó cả sang ngày sau; khách **không nghe máy** thì vẫn bấm *Đã gọi*, chọn *không
        nghe máy*, mục cũng rời. Khối *Cần gọi lại* hiện **ở trang Vận hành và ở màn hàng chờ quầy**, vì người đứng quầy không
        mở trang Vận hành — **thay 2026-12-13** (chủ repo chọn trong câu hỏi có sẵn phương án, `T-463`): khối **chỉ ở trang
        Vận hành**, vì người đứng quầy nay mở trang ấy để nhận và duyệt đơn (`T-468`). *Suy ra của Claude* (ADR-159 điểm
        2): đơn hotline đặt trước bị huỷ **không** vào danh sách — lời
        chỉ nói *đơn web*.

25. **Khách tự chọn bàn, và đôi khi nhân viên xếp chỗ — cả hai đều đúng; đông khách thì ngoài đời
    CÓ người đứng chờ và quán xếp hàng chờ** (chủ quán chốt 2026-09-04, trả lời `A8` và `A9`).
    Nguyên văn: *"cả 2 khách tự chọn đôi khi nhân viên xếp"* và *"có khách đứng chờ, xếp hàng
    chờ"*.
    - **Không có một luật xếp chỗ duy nhất để mã hoá.** Hệ thống phải chịu được cả hai đường, và
      không được bắt buộc một trong hai.
    - **Hàng chờ tồn tại ở ngoài đời.** Đây là dữ kiện, không phải một tính năng: chủ quán xác nhận
      có người đứng chờ và quán có xếp hàng.
    - **Máy KHÔNG giữ hàng chờ; người đứng quầy (POS) tự điều phối khách chờ khi cần** (chủ quán
      chốt 2026-09-06, trả lời `U-039`). Nguyên văn: *"không. pos sẽ điều phối khách nếu cần."*
      ⇒ *Khách chưa có bàn* **không** phải một khái niệm dữ liệu — không có phiên, không có hàng
      đợi nào sống trong hệ thống. §6.24 (*ai tới trước ăn trước*) vẫn chỉ áp cho khách **đã ngồi**
      bàn; người đứng quầy nhớ và xếp khách chờ hoàn toàn ngoài máy, như hôm nay.
    - **Khách mới quét mã ở bàn mà khách trước chưa tính tiền thì vào hàng chờ của bàn ấy** (chủ repo trả lời trong hội thoại 2026-12-28, T-581; chưa có xác nhận lời đến từ chủ quán, đóng **U-164**). Nguyên văn: *"hãy để
      cho khách quét mã và để vào hàng chờ với nốt chờ khách đang ăn tính tiên và chi tính tiên khách mới khi cửa hàng đã xác nhận rằng khách
      cũ đã ăn xong và thành toán."* ⇒ Khách mới gửi món được, thấy lời báo đang đợi khách trước, và hoá đơn của họ chỉ bắt đầu khi quầy đã
      xác nhận khách trước ăn xong và trả tiền. Lời này **nới** gạch trên cho đúng một ca: khách **đã có bàn** và đã quét mã. Khách đứng ở cửa,
      chưa có bàn, thì máy vẫn không giữ.
    - **Bàn bị bỏ quên từ hôm trước thì báo đỏ, và báo cho người đứng quầy và chủ quán** (chủ repo trả lời trong hội thoại 2026-12-28, T-581; chưa có xác nhận lời đến từ chủ quán). Nguyên văn: *"báo đỏ và thông tin cho
      người đứng quầy và chủ quán."*
      Lúc đóng bàn ấy (chủ repo nhận đề xuất trong hội thoại cùng ngày, T-584, đóng **U-165**; chưa có xác nhận lời đến từ chủ quán), nguyên văn:
      *"chọn theo đề xuất hết, làm backlog để dựng trang thật"*. Hai đề xuất được nhận: khách **đã trả** hôm ấy mà quên bấm thì tiền tính vào **ngày đóng, kèm
      ghi chú**; khách **chưa trả và không ai nhớ là ai** thì đóng bàn, ghi là **quán mất khoản ấy, kèm lý do**. Còn nhớ khách là ai thì vẫn là nợ có tên
      (§6.14). *Lời chưa nói* khoản mất có tính vào doanh thu không, và ai được ghi: **U-170** còn mở.
    - **Mười một bàn ban đầu mỗi bàn 4 CHỖ NGỒI, và ĐÃ ĐÁNH SỐ sẵn** (chủ quán chốt 2026-09-06, trả
      lời `U-040`). Nguyên văn: *"11 bàn mỗi bàn 4 chỗ, đã đánh số."* ⇒ Vế mà **ADR-027** cần —
      *bàn gọi tên được từng cái* — coi như đủ cho **mười một** bàn ban đầu.
      - **Cùng câu, chủ quán báo một dữ kiện quán vừa đổi:** *"hôm nay tôi mua thêm bàn, hãy để 15
        bàn."* ⇒ §1 sửa **Số bàn: 11 → 15** (2026-09-06, chi tiết ở §1).
      - **Bốn bàn mới cũng 4 CHỖ NGỒI mỗi bàn** (chủ quán chốt 2026-09-08, trả lời vế thứ nhất của
        `U-042`). Nguyên văn: *"thêm 4 bàn mới mỗi bàn 4 chỗ."* ⇒ **cả mười lăm bàn đều 4 chỗ/bàn**,
        không còn hai loại bàn khác nhau về sức chứa.
        - *Phép nhân của người viết, không phải lời chủ quán:* 15 × 4 = **60 chỗ ngồi** (tính
          2026-09-08). Chủ quán chưa nói con số 60 lần nào — đếm lại, đừng trích nó như một lời
          chốt (`work/findings.md` **F-003**).
      - **Bốn bàn mới ĐÁNH SỐ NỐI TIẾP: 12 · 13 · 14 · 15** (chủ quán chốt **2026-09-16**, trả lời
        vế cuối của `U-042` — câu ấy nay **đóng**). Nguyên văn: *"trả lời nối tiếp 12–15"*.
        ⇒ Danh sách bàn của quán là **1…15**, mỗi cái gọi tên được bằng đúng số của nó — vế mà
        **ADR-027** cần (*chỉ ghép sang bàn trống*, nên phải gọi tên được **từng** bàn) nay **hết
        hở**, và `work/backlog_done/backlog_AD.md` **ADM-03** (danh sách bàn) cũng vậy.
        - *Chỗ lời chốt không nói, đừng đọc thêm* (`CLAUDE.md` §3.5): không lời nào nói bàn có
          **tên** nào ngoài số, không lời nào nói bốn bàn mới đặt ở khu nào, và không lời nào gắn
          thứ tự số với vị trí ngồi trong quán.

26. **Trả trước cho một đơn ĐẶT TRƯỚC giao/lấy vào một ngày SAU: doanh thu tính vào NGÀY GIAO/LẤY
    hàng, không phải ngày nhận tiền; và quán chỉ nhận đặt trước cho TỐI ĐA một ngày sau** (chủ quán
    chốt 2026-09-06, trả lời `U-036`). Nguyên văn: *"quán nhận đơn trước 1 ngày, doanh thu tính vào
    ngày đem hàng cho khách."*
    - **Đây là chiều NGƯỢC của luật nợ ở §6.14, và đối xứng với nó — đừng nhớ nhầm thành một.** Nợ
      là tiền về **sau** một lần bán **đã xong** (⇒ tính vào ngày bán); đây là tiền về **trước** một
      lần bán **chưa xong** (⇒ tính vào ngày bán, tức ngày giao/lấy). Cả hai đều lấy mốc theo
      **ngày việc bán thật sự xảy ra**, không theo ngày tiền đổi tay.
    - **Quán không nhận đặt trước xa hơn một hôm** — không có ca "trả trước hôm nay cho đơn ba ngày
      sau". Khoảng cách tối đa giữa ngày nhận tiền và ngày giao là **một** ngày.
    - ⇒ **Một khoản trả trước nhận hôm nay cho đơn giao ngày mai nằm trong két hôm nay nhưng KHÔNG
      vào doanh thu hôm nay.** Công thức đối soát §6.4 (`docs/product/1-system-design/architecture.md`)
      cần thêm một dòng cho khoản này, đối xứng với dòng *nợ ghi trong ngày* nhưng ngược chiều.
      Xem `docs/decisions.md` **ADR-040**.
27. **Sau khi nhập bù xong một ngày có bán trên sổ giấy: POS hoặc chủ quán ngồi lại chấm con số của
    ngày ấy, vào CUỐI BUỔI BÁN HÀNG** (chủ quán chốt 2026-09-06, trả lời `U-037`). Nguyên văn: *"pos
    hoặc chủ quán cuối buổi bán hàng."*
    - **Cùng người, cùng nhịp đã làm việc đối soát hằng ngày ở §6.10** — không phải một vai trò mới,
      không phải một mốc vận hành mới. Ngày còn `N > 0` lượt bán trên giấy chưa nhập là ngày chưa
      đối soát xong (**ADR-037**); khi `N` về 0 thì đúng buổi đối soát cuối ngày ấy (hoặc buổi hôm
      sau, nếu nhập bù xảy ra sau khi buổi hôm đó đã đóng sổ) là lúc con số được chấm lại.

## 7. Nhật ký chốt

**§7.2 luôn giữ ít nhất một chỗ suy ra chưa xác nhận, và mục này KHÔNG nói con số ấy là bao nhiêu**
— con số đúng đọc ở tiêu đề §7.2 rồi đếm lại ở bảng của nó (`work/findings.md` **F-003**: một phép
đếm của người viết không phải một quyết định, và một dòng chép lại nó ở đây là bản thứ hai sẽ trôi
— **F-001**).

Đường đi tới nay: bảng giá đã đầy, cả năm kênh đều có luồng, ba mục suy luận S-1–S-3 đã được chủ
quán trả lời thẳng ngày 2026-08-30 (§7.1, ba dòng đánh dấu *xác nhận S-*), và **S-4** — chỗ suy ra
sinh ngày 2026-08-31 từ lời chủ quán về cách bếp gom việc (§5.4) — đã được trả lời ngày
**2026-09-01**. Cùng ngày, lời chốt cho U-021 đẻ ra **S-5** (bấm *"đã bưng ra bàn"* theo đơn vị
nào); ngày **2026-09-04**, lời chốt cho U-031 đẻ ra **S-6** theo đúng một kiểu — chủ quán trả lời
**ai bấm**, câu hỏi còn vế **bấm theo gì / bấm lúc nào**. Mục này giữ lại **ai chốt cái gì, ngày
nào**, để phiên sau muốn lật lại một quyết định thì biết đang lật lại điều gì.

### 7.1 Chủ quán đã chốt những gì

| Ngày | Chốt cái gì | Ghi ở |
|---|---|---|
| 2026-08-19 | Thành phần bếp làm ra của cả bốn suất bán | §4.5 |
| 2026-08-24 | Đơn hotline đi bằng kênh riêng, không gắn bàn | §2 |
| 2026-08-29 | Sửa: kênh đó tên `phone_preorder`, và **`staff_pos` không dùng cho đơn hotline** | §2 |
| 2026-08-29 | Suất giò = 9.000 + tiền 4 cái bánh; bánh trong suất giò **có** nhận nhân | §4.3 · §4.5 |
| 2026-08-30 | **Suất trứng = giá trứng + tiền 4 cái bánh**, cộng gộp thành phần như suất giò | §4.3 |
| 2026-08-30 | Thu tiền **lúc trao hàng** là đường mặc định, tiền mặt hoặc VietQR | §6.3 |
| 2026-08-30 | **Sửa cùng ngày:** đơn mang đi — cả ba kênh — khách **được chọn trả trước**; huỷ đơn đã trả trước ⇒ hoàn theo §6.4 | §6.3 · §6.4 |
| 2026-08-30 | **Quán tự đi giao**, đơn giao mang trạng thái "đang giao" | §6.7 |
| 2026-08-30 | Đơn web (`delivery`, `pickup`) **cần quầy duyệt** như đơn QR | §6.2 |
| 2026-08-30 | Đơn mang đi **vẫn có nước chấm**, gói riêng | §6.6 |
| 2026-08-30 | `phone_preorder` kết thúc **cả hai kiểu**; nhân viên hỏi khách khi nhận điện thoại | §5.2 |
| 2026-08-30 | **Hoàn tiền được phép**, quyết định từng ca ở quầy, không có luật cứng | §6.4 |
| 2026-08-30 | Thông tin liên hệ: quầy cung cấp theo tình huống thật, có trường bắt buộc | §6.5 |
| 2026-08-30 | **Phân trạm**: quầy · tráng bánh · gấp bánh là ba trạm riêng; `canh` + `don_ban` chung một người | §3 |
| 2026-08-30 | **Chủ quán thỉnh thoảng đứng quầy** — làm việc của trạm `quay`, vẫn giữ vai chủ quán | §3 |
| 2026-08-30 | Đơn hotline mà khách tới ăn tại quán ⇒ **huỷ**, khách gọi lại bằng `qr_table` | §2 |
| 2026-08-30 | *(xác nhận S-1)* Quả trứng **lên giá theo nhân** ⇒ phụ thu suất trứng **×5**, suất trứng nhân thường = **25.000** | §4.3 · §4.6 |
| 2026-08-30 | *(xác nhận S-2)* Số điện thoại và địa chỉ giao **đúng là hai trường bắt buộc** | §6.5 |
| 2026-08-30 | *(xác nhận S-3)* **Người đứng quầy** là người quyết định và ghi vết mỗi lần hoàn tiền | §6.4 |
| 2026-08-30 | **Chỉ người đứng quầy được huỷ đơn**, bấm trên máy POS ở quầy | §6.13 |
| 2026-08-30 | Quyền huỷ gắn **chỗ đứng, không gắn chức vụ**: chủ quán không đứng quầy thì **nhờ người đứng quầy bấm** | §6.13 |
| 2026-08-31 | **Năng lực bếp**: 2 nồi tráng bánh, mỗi nồi 3 quả trứng ⇒ **6 quả một mẻ** | §5.4 |
| 2026-08-31 | Bếp **làm theo mẻ**, không làm lần lượt từng suất — làm lẻ thì mất thời gian và mất nhiệt | §5.4 |
| 2026-08-31 | **Đơn trả trước** trả bằng đúng hai phương thức đang có (tiền mặt / VietQR), và **POS xác nhận vào lúc nhận tiền** — đóng U-005 | §6.3 |
| 2026-08-31 | **Ghép bàn là chuyện có thật ở quán** | §6.16 |
| 2026-08-31 | **Ghép bàn ⇒ MỘT phiên, MỘT hoá đơn** — một phiên gắn được nhiều bàn; "một bàn một phiên" đọc lại thành "một bàn thuộc nhiều nhất một phiên" — đóng U-006 | §6.16 |
| 2026-08-31 | **Khách không trả được thì CHO NỢ**; đóng phiên trên POS phải ghi **ai nợ, nợ bao nhiêu** — đóng U-007 | §6.14 |
| 2026-08-31 | **Năng lực một nồi, một lần tráng**: 3 trứng **hoặc** 2 bánh **hoặc** 1 trứng + 1 bánh ⇒ trứng và bánh **tranh nhau cùng một nồi** — đóng U-008 | §5.4 |
| 2026-08-31 | **Bỏ nút bấm ở trạm bếp**: không ai bấm "đã làm xong" / "đã bưng ra bàn"; **POS tự cập nhật** số đã làm cho từng bàn — đóng U-009 | §5.4 |
| 2026-08-31 | **Đơn mang đi KHÔNG chung bảng gom việc với bàn**; nhưng khách **đang ngồi bàn** gọi suất đem về thì suất ấy thuộc **phiên bàn**, kèm note "đem về" — đóng U-010 | §5.4 · §6.15 |
| 2026-08-31 | **Máy không gom, người gom**: hệ thống chỉ hiện tổng nhu cầu, không tự chia mẻ / xếp nồi / quyết thứ tự — đóng U-011 | §5.4 |
| 2026-08-31 | Người đứng quầy phải nhìn được cùng lúc (đếm được sáu, tính tới ngày này): tổng còn phải làm theo thành phần · chia cho bàn nào · bàn đang ăn / đang chờ · mỗi bàn đã phục vụ bao nhiêu · mỗi bàn còn thiếu gì · quán hiện đang thế nào | §5.4 |
| 2026-08-31 | **Người đứng quầy bấm ghép bàn trên POS**; **chỉ ghép được khi bàn kia còn trống** (trả lời U-013) | §6.16 |
| 2026-08-31 | **POS ghi nhận khi người nợ quay lại trả**; doanh thu tính vào **ngày ghi nợ**, không phải ngày trả (trả lời U-012) | §6.14 |
| 2026-09-01 | **Sửa giá được ngay giữa giờ bán** — không phải chờ hết buổi (trả lời U-014) | §6.17 |
| 2026-09-01 | **Lượt gọi trước mốc giữ giá cũ, lượt gọi sau mốc áp giá mới** ⇒ một hoá đơn được phép mang **hai mức giá**, chủ quán chấp nhận (trả lời U-015) | §6.17 |
| 2026-09-01 | **Đổi THÀNH PHẦN một suất bán thì phải chờ hết buổi bán** — khác hẳn ba chiều tiền (trả lời U-016) | §4.5 · §6.17 |
| 2026-09-01 | *(trả lời S-4, vế 1)* Bánh gấp xong **CÓ nằm chờ** trước khi ra bàn — chờ đủ đĩa · chờ người rảnh tay bưng · chờ món khác của cùng bàn ⇒ *làm xong* và *ra bàn* là **hai** việc, bảng quầy có **bốn** con số | §5.4 |
| 2026-09-01 | *(trả lời S-4, vế 2)* **Người đứng quầy bấm** nút "đã làm xong" trên POS — ba trạm bếp vẫn không bấm gì (U-009 nguyên vẹn) | §5.4 |
| 2026-09-01 | **Bấm "đã làm xong" theo MẺ** — không theo từng cái, không theo cả bàn (trả lời U-017) | §5.4 |
| 2026-09-01 | **Máy chỉ NHẮC một câu, không chặn**, khi chủ quán sửa thành phần suất giữa giờ bán ⇒ luật "chờ hết buổi" là luật cho **người** (trả lời U-018) | §6.17 |
| 2026-09-01 | **POS bấm cả con số "đã bưng ra bàn"** — cùng chỗ đứng đã bấm *"đã làm xong"*; ba trạm bếp vẫn không bấm gì (trả lời U-021) | §5.4 |
| 2026-09-01 | **Bấm nhầm một mẻ thì LÙI ĐƯỢC**, và **không có mốc thời gian cứng** — người đứng quầy quyết từng ca (trả lời U-024) | §5.4 |
| 2026-09-01 | **Đơn đã xác nhận thì SỬA được, sửa trên POS** — không phải huỷ rồi tạo lại; vế *sửa/huỷ được tới trạng thái nào* **chưa** trả lời (trả lời một nửa U-022) | §6.19 |
| 2026-09-01 | **POS bấm mốc đơn giao tận nơi VÀO trạng thái "đang giao"** — mốc ra vẫn do người đi giao bấm (trả lời U-023) | §6.7 |
| 2026-09-01 | **Đối soát cuối ngày có NGUỒN THỨ BA: tin nhắn báo có** — phần khách chuyển khoản đối chiếu bằng tin nhắn, vì két chỉ giữ tiền mặt (trả lời U-019) | §6.10 |
| 2026-09-01 | **Hoàn tiền tính vào doanh thu NGÀY HOÀN**, không phải ngày bán gốc — ngược chiều với luật nợ ở §6.14 (trả lời U-019) | §6.4 |
| 2026-09-01 | **Một lần thu chia được nhiều phương thức**; POS ghi **bao nhiêu tiền mặt, bao nhiêu chuyển khoản** (trả lời U-020) | §6.18 |
| 2026-09-02 | **Sửa sai bằng CẬP NHẬT, không hoàn tác; mỗi lần giữ bản trước, bản sau, lý do, người sửa** — *"để đối chiếu"* (xác nhận GĐ-01 và GĐ-05, kèm yêu cầu mới) | §6.22 |
| 2026-09-02 | **Dòng vừa sửa lấy GIÁ ĐANG HIỆU LỰC LÚC SỬA** — sửa một dòng là đặt lại mốc khoá giá của dòng ấy; ngoại lệ có chủ ý của §6.17 (trả lời U-026) | §6.19 |
| 2026-09-02 | **Đơn đã `Hoàn thành` cũng HUỶ được, POS quyết trong thực tế** (trả lời U-027) — cùng luật với *sửa*: không mốc trạng thái nào chặn | §6.19 |
| 2026-09-02 | **Không mảng quản trị nào phải chạy cùng bản bán hàng đầu tiên** — *"bán hàng xong chạy được thì để chạy trước"* (trả lời U-030) | — *phạm vi MVP, không phải dữ kiện quán; ghi ở `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7* |
| 2026-09-02 | **Sửa đơn được ở BẤT KỲ trạng thái nào**, POS quyết theo tình hình thực tế — không có mốc trạng thái cứng (trả lời nốt U-022; vế *huỷ* **không** được chạm tới, thành U-026) | §6.19 |
| 2026-09-02 | **Sổ giấy: POS hoặc chủ quán giữ và nhập lại, nhập ngay khi có thể** — có điện lại giữa buổi thì làm tiếp trên hệ thống, ghi tay cập nhật sau (trả lời U-025) | §6.11 |
| 2026-09-02 | **Món hết sau khi khách đã chọn: POS bàn với khách, quyết tại lúc thoả thuận xong** — không tự thay thế, không tự huỷ (đóng câu 3 bảng §10) | §6.20 |
| 2026-09-02 | **Khách nói đã chuyển khoản mà chưa thấy báo có: POS bàn với khách, quyết ngay lúc đó** — hai đường ra là ghi nợ (§6.14) hoặc chờ tin nhắn (§6.3) | §6.21 |
| 2026-09-01 | **Ba mảng quản trị vào phạm vi phần mềm**: nguyên liệu · con người · tài chính — lật ngược ranh giới cũ *"không quản lý nguyên liệu, tồn kho, chấm công, kế toán"*; chủ quán **xác nhận lại 2026-09-02** | **§8** |
| 2026-09-04 | **Lượt bán ghi trên giấy tính doanh thu vào NGÀY QUÁN BÁN**, không phải ngày gõ vào máy (trả lời **U-032**) — ⇒ doanh thu một ngày **đã đối soát** có đổi về sau, đúng một ca; xem ADR-037 | §6.11 |
| 2026-09-04 | **Mất mạng mà hệ thống vẫn sống ⇒ WEB NGỪNG NHẬN ĐƠN**, có một dòng thông báo; khách đặt qua **hotline**, quán **ghi giấy trực tiếp với POS** (trả lời **U-035**) — điều kiện thứ ba của I-008 | §6.11 |
| 2026-09-04 | **Đơn GIAO TẬN NƠI không có ngoại lệ: POS vẫn bấm mốc *"đã ra bàn"* của từng việc trạm** — nguyên văn *"pos"*; người đi giao vẫn chỉ giữ *đã giao* + *đã thu tiền* (trả lời **U-031**). *Vế **lúc nào** bấm thì chưa nói ⇒ **S-6** ở §7.2* | §5.4 · §6.7 |
| 2026-09-04 | **Mảng nguyên liệu làm ở mức SỔ GHI TAY ĐIỆN TỬ** — máy **không** tự trừ tồn theo công thức, nên phần mềm không cần định lượng từng thành phần; kèm **một mục tổng nhập hàng ngày, chủ quán tự nhập số liệu** | **§8.4** |
| 2026-09-04 | **Một ngày bán ĐÚNG MỘT BUỔI — buổi sáng — và quán KHÔNG có mở ca / đóng ca**: *"cứ đến giờ là bán rồi tối đếm tiền"* (trả lời `A1` `A2`) ⇒ không có mốc vận hành nào nhỏ hơn **ngày bán**; xem **ADR-038**. *Vế cửa sổ 06:00–11:00 của §1 **chính là** một buổi ấy là suy ra ⇒ **S-7** ở §7.2* | §6.23 |
| 2026-09-04 | **Thứ tự bưng do POS quyết, luật cơ sở là ai tới trước ăn trước, ưu tiên khách vội là ngoại lệ *đôi khi*** (trả lời `A5` `A6`) — máy **không** xếp thứ tự thay người; không mâu thuẫn §5.4 vì mẻ quyết *cái gì chín trước*, luật này quyết *bưng cho ai trước* | §6.24 |
| 2026-09-04 | **Tiền đầu két có thật: chủ quán bỏ tiền lẻ cho POS lấy tiền thối, máy giữ một số mặc định SỬA ĐƯỢC; giữa buổi KHÔNG ai lấy tiền ra** (trả lời `A3` `A4`) ⇒ vế còn thiếu của đối soát 0đ §6.10, và là **I-021**. Cộng **mục tổng quan của chủ quán** — sáu con số (trả lời `A10`) | **§8.5** · **§8.6** · §6.25 |
| 2026-09-06 | **Đơn HUỶ sau khi bếp làm xong: phần đã làm chuyển cho bàn khác đang chờ, POS chọn và cập nhật** (trả lời **U-033**) — nguyên văn *"tính vào bàn khác, pos sẽ cập nhật bánh này đem ra cho bàn nào"* | §5.4 |
| 2026-09-06 | **Mục tổng hàng ngày ghi HAI con số — mua vào và đã dùng — để biết thừa/thiếu** (trả lời **U-034**) — nguyên văn *"đồ mua trong ngày và đồ dùng trong ngày để tôi biết còn thừa thiếu bao nhiêu"* | §8.4 |
| 2026-09-06 | **Trả trước cho đơn giao ngày SAU: doanh thu tính ngày GIAO, nhận trước tối đa MỘT ngày** (trả lời **U-036**) — nguyên văn *"quán nhận đơn trước 1 ngày, doanh thu tính vào ngày đem hàng cho khách"*; xem **ADR-040** | §6.26 |
| 2026-09-06 | **Sau khi nhập bù xong: POS hoặc chủ quán chấm lại con số vào CUỐI BUỔI BÁN HÀNG** (trả lời **U-037**) — nguyên văn *"pos hoặc chủ quán cuối buổi bán hàng"* | §6.27 |
| 2026-09-06 | **Tiền đầu két nhập CẢ HAI: bảng theo từng mệnh giá VÀ tổng cộng** (trả lời **U-038**) — nguyên văn *"tổng của từng mệnh giá và tổng của tất cả các mệnh giá cộng lại với nhau"* | §8.5 |
| 2026-09-06 | **Máy KHÔNG giữ hàng chờ bàn; POS tự điều phối khi cần** (trả lời **U-039**) — nguyên văn *"không. pos sẽ điều phối khách nếu cần"* | §6.25 |
| 2026-09-06 | **Mười một bàn ban đầu: 4 chỗ/bàn, đã đánh số; quán vừa mua thêm bàn ⇒ Số bàn 11 → 15** (trả lời **U-040**) — nguyên văn *"11 bàn mỗi bàn 4 chỗ, đã đánh số, hôm nay tôi mua thêm bàn, hãy để 15 bàn"*. *Chỗ ngồi/đánh số của 4 bàn mới **chưa** trả lời ⇒ **U-042*** | §1 · §6.25 |
| 2026-09-06 | **Danh mục nguyên liệu bắt đầu có TÊN — mười bốn thứ đầu tiên, còn bổ sung dần** (chủ quán tự liệt kê, không trả lời riêng một U-XXX nào) — nguyên văn *"nhân thịt, nhân thịt mộc nhĩ, rau mùi tàu, quất, hành tây, mì chính, hạt nêm, đường trắng, đường đen, gạo, bột bánh cuốn, hạt tiêu, nước mắm, dầu rửa bát"*; đơn vị tính và ngưỡng nhắc sắp hết vẫn chưa có | §8.4 |
| 2026-09-07 | **Đặt tên chủ cho hai phụ thuộc PT-5/PT-2: đường báo đơn web về quầy là Telegram, hạ tầng vận hành là một VPS duy nhất** (chốt bởi chủ repo, không phải một câu hỏi U-XXX — đóng một phần **F-027**) — xem **ADR-041** | §1 |
| 2026-09-08 | **Bốn bàn mới cũng 4 chỗ/bàn ⇒ cả 15 bàn đều 4 chỗ** (trả lời vế **chỗ ngồi** của **U-042**) — nguyên văn *"thêm 4 bàn mới mỗi bàn 4 chỗ"*. *Vế **cách đánh số** bốn bàn mới **vẫn chưa** trả lời ⇒ **U-042** ở lại, hẹp hơn* | §1 · §6.25 |
| 2026-09-08 | **Vế *"còn thiếu gì không"* của mục tổng quan là thiếu NGUYÊN LIỆU, và tập nguyên liệu là Danh mục §8.4** (trả lời **U-041**) — nguyên văn *"về nguyên liệu hãy tham khảo «Danh mục nguyên liệu» tại `master_plan/shop-facts.md`"*. *Máy biết một nguyên liệu đang thiếu **bằng cách nào** thì lời ấy không nói — danh mục mới có tên, chưa có đơn vị và ngưỡng ⇒ **U-045*** | **§8.6** · §8.4 |
| 2026-09-08 | **Menu có tên từng món, và vế *"còn thiếu gì"* chạm nốt hai đường còn lại** (bổ sung cho **U-041**, cùng ngày, lượt sau) — nguyên văn *"đối với nguyên liệu và con người đã có. đối với menu: tôi muốn có suất đầy đủ trứng tai, đầy đủ trứng chín, đầy đủ trứng vàng, suất giò, suất trứng chín, suất trứng tái, suất trứng vàng. bánh cuốn khách sẽ lựa chọn ăn bao nhiêu cái thì tuỳ. giò: khách có thể gọi bao nhiêu cũng được. canh bánh cuốn."* Bảy tên đầu khớp §4.3; **giò bán rời** và **canh bánh cuốn** thì §4 chưa từng có ⇒ **U-046** · **U-047**. *Việc mục tổng quan bày cả ba đường là suy ra ⇒ **S-8** ở §7.2* | **§4.9** · §8.6 |
| 2026-09-08 | **Số thành phần TRONG một suất là HẰNG SỐ; "bao nhiêu cũng được" là số lượng món bán rời** (đóng **U-047**) — nguyên văn *"đó là SỐ LƯỢNG khách gọi món bán rời. số bánh / số giò TRONG MỘT SUẤT là không đổi"* ⇒ suất giò 4 bánh · suất trứng 4 bánh · combo 3 bánh đứng nguyên, và **giò bán rời** thành một dòng menu. *Giá 9.000 của dòng ấy là hệ quả tính từ luật 1 §4.6, chủ quán chưa đọc thành lời ⇒ **S-9*** | §4.3 · §4.5 · §4.9 |
| 2026-09-08 | **Canh bánh cuốn: bưng kèm sẵn, KHÔNG tính tiền, nhưng vẫn phải là một dòng menu khách chọn SỐ LƯỢNG** (đóng **U-046**) — nguyên văn *"canh bánh cuốn bưng kèm sẵn không tính tiền nhưng cần có trong menu để khách chọn vì đôi khi 1 suất đầy đủ khách muốn có 2 bát canh, 1 bát cho con và 1 bát cho mẹ"* ⇒ dòng menu **0đ có số lượng**, và việc trạm `canh` hết suy ra được từ số suất (§5.3). *Kèm sẵn mấy bát, và con số khách chọn là tổng hay phần thêm ⇒ **U-048*** | §4.2 · §4.3 · §4.5 · §5.3 |
| 2026-09-08 | **KHÔNG suất nào bưng kèm canh; số bát bếp bưng đúng bằng lựa chọn của khách** (đóng **U-048**, mở cùng ngày) — nguyên văn *"mỗi suất bếp sẽ không bưng kèm theo canh. bếp bưng canh như nào dựa vào lựa chọn thực tế của khách"* ⇒ phần kèm sẵn là **0 bát**, nên con số ở dòng *canh bánh cuốn* là **TỔNG số bát**, không phải phần thêm; không chọn ⇒ **0 bát** và đơn ấy không có việc *canh* nào xuống bếp. Chữ *"bưng kèm sẵn"* của lời chốt `U-046` cùng ngày vì thế chỉ còn nghĩa **không tính tiền** — ô 0đ §4.2 · §4.3 đứng nguyên | §4.2 · §4.5 · §4.9 · §5.3 |
| 2026-09-08 | **Người ĐI GIAO là một trong BỐN VAI của §3, không phải người thứ năm — và POS chỉ định ai đi từng lần** (đóng **U-049**) — nguyên văn *"1 trong bốn vai trên có thể là bất cứ ai pos sẽ chỉ định."* ⇒ con số người của quán đóng lại ở **bốn vai + chủ quán**; *đi giao* không thành trạm thứ sáu, không thêm dòng nào vào bảng ca/bảng lương. *Lúc người ấy rời quán thì **trạm của họ ai gánh** — lời chốt không nói ⇒ **U-050*** | **§3** · §6.7 · §8.6 |
| 2026-09-08 | **Hoàn tiền trả lại bằng gì cũng không có luật cứng — POS quyết từng ca** (đóng **U-044**) — nguyên văn *"tuỳ vào tình hình thực tế, pos quyết định"* ⇒ khách đã chuyển khoản có thể được hoàn bằng **tiền mặt lấy trong két** hoặc **chuyển khoản lại**, và ngược lại. *Vết hoàn tiền phải ghi thêm **phương thức trả lại** là suy ra từ §6.10, không phải lời chủ quán*; hệ quả cho phép trừ tiền két: **I-021** viết lại, **ADR-046** | **§6.4** · §8.5 |
| 2026-09-15 | **Lúc một vai rời quán đi giao, NGƯỜI ĐỨNG QUẦY (POS) gánh trạm của người ấy — và khoảng trống ấy KHÔNG là thiếu người** (đóng **U-050**) — nguyên văn *"pos gánh, không thiếu người vì đi ship luc quán vắng."* ⇒ ba trạm riêng có **một** ngoại lệ: `quay` kiêm trạm bị bỏ trống trong lúc có người đi giao; khoảng trống ấy không tính vào số 7 của §8.6 — cách đọc lúc ấy coi “lúc quán vắng” là lý do; chủ quán bổ sung điều kiện chỉ đi giao lúc vắng ngày 2026-09-27 (U-060), xem §3. *Khi chính người đứng quầy đi giao thì ai gánh `quay` — lời chốt va lời `U-049` (*"bất cứ ai"*) ⇒ **U-052*** | **§3** · §8.6 |
| 2026-09-15 | **KHÔNG có ngưỡng nhắc sắp hết: chủ quán tự đọc hai con số mua vào · đã dùng rồi tự kết luận thiếu hay đủ** (đóng **U-045**) — nguyên văn *"chủ quán tự đọc rôi đưa ra kết luận"* ⇒ máy không kết luận, không nhắc; danh mục §8.4 không mọc cột *ngưỡng*; §8.4 đứng nguyên ở mức sổ ghi tay điện tử. *Mục tổng quan bày gì cho vế nguyên liệu thì lời ấy không nói ⇒ **U-051**; đơn vị tính vẫn ở câu **B12*** | **§8.4** · §8.6 |
| 2026-09-16 | **Bốn bàn mới đánh số NỐI TIẾP 12 · 13 · 14 · 15 ⇒ danh sách bàn là 1…15** (đóng **U-042**, vế cuối) — nguyên văn *"trả lời nối tiếp 12–15"*. ⇒ mọi bàn gọi tên được bằng đúng số của nó: vế **ADR-027** cần (*chỉ ghép sang bàn trống*) và `work/backlog_done/backlog_AD.md` **ADM-03** hết hở. *Không lời nào nói bàn có tên ngoài số, cũng không lời nào gắn số với vị trí ngồi* | **§1** · §6.25 |
| 2026-09-16 | **Web ngừng nhận đơn KHÔNG do đồng hồ: máy BÁO, POS QUYẾT, mở lại bằng NÚT** (đóng **U-043**) — nguyên văn *"hiên thông báo để pos quyết định nếu dừng cần có nut mở lại"* ⇒ không có con số cửa sổ nào; hệ thống hiện thông báo ở quầy, POS quyết dừng ba kênh khách tự bấm, và đã dừng thì không tự mở lại. ⇒ lật luật 1 của `docs/product/1-system-design/05-realtime-va-du-phong.md` §3 và một câu *Verification* của **I-008** (**ADR-047**). *Lúc ấy mở U-053; đã đóng 2026-09-25, xem §6.11.* | **§6.11** · `quality/invariants.md` **I-008** |
| 2026-09-16 | **Mục tổng quan bày THỜI GIAN NHẬP · TỔNG ĐÃ DÙNG · SỐ THIẾU do máy trừ** (đóng **U-051**) — nguyên văn *"thời gian nhâp sản phẩm và tổng đã sử dụng lấy thiếu bằng tổng đã nhập trừ đi sử dụng"* ⇒ *thiếu = tổng đã nhập − tổng đã dùng*; máy **cộng dồn hộ** nhưng vẫn không có ngưỡng và không kết luận (`U-045` đứng nguyên), §8.4 vẫn ở mức sổ ghi tay điện tử. *Lúc ấy mở U-054; lời bổ sung đã chốt mốc ngày mua sản phẩm, ghi nhận 2026-09-27 tại §8.4.* | **§8.4** · §8.6 (hàng 7) |
| 2026-09-16 | **NGƯỜI ĐỨNG QUẦY KHÔNG BAO GIỜ ĐI GIAO** (đóng **U-052**) — nguyên văn *"người đứng quầy khônng đi giao"* ⇒ chữ *"bất cứ ai"* của `U-049` hẹp lại còn **ba** vai (`trang_banh` · `gap_banh` · `canh`+`don_ban`); trạm `quay` không bao giờ bỏ trống vì đi giao, nên lời *"pos gánh"* của `U-050` luôn có người gánh. *Lời này không đụng tới chủ quán — §3 vẫn để chủ quán thỉnh thoảng đứng quầy* | **§3** · §8.6 |
| 2026-09-20 | **Mảng CON NGƯỜI làm tới CẢ BA MỨC: ai đang trực trạm nào · chấm công · tính lương trên máy** (xác nhận lại lời chốt **Đ-4** ngày 2026-09-01; việc đi hỏi: `work/backlog_done/backlog_AD.md` **ADM-53**) — chủ quán chọn *"Đúng, cả ba mức"*. *Lời này chốt **mức sâu**, không chốt một con số nào: đơn giá công, kỳ trả lương, quyền xem lương vẫn là các câu `C23`…`C35` ở `work/backlog_done/admin-questions.md` §3* | **§8.7** |
| 2026-09-20 | **Mỗi lần ĐỔI NGƯỜI Ở QUẦY là một mốc CÓ GIỜ — ghi cả ai vào, ai ra** (trả lời câu `C36`; hỏi qua `work/backlog_done/backlog_AD.md` **ADM-53**, chuyển về owner qua **ADM-21**, cùng ngày) — nguyên văn *"Có — ghi cả mốc đổi, ai vào ai ra lúc mấy giờ"* ⇒ đơn nào, huỷ nào, hoàn tiền nào cũng truy ra được người đang đứng quầy lúc ấy. Đây là dữ kiện **đầu tiên** đỡ được luật quyền gắn **chỗ đứng** của §6.13 và **ADR-016**. *Lúc ấy mở U-055/U-056/U-057; cập nhật 2026-09-25 ở §8.8: U-055/U-056 đã có lời, U-057 có lời một phần.* | **§8.8** · §8.7 (mức 1) |
| 2026-09-25 | Chủ quán trả lời C24–C35 về phân công, công, lương và quyền xem (T-091); giữ riêng các vế chưa rõ | §8.7 |
| 2026-09-25 | Chủ quán sửa B19/B20: cách gọi và việc dùng lại ngày mai; không có người ghi hỏng / đổ / cháy (T-095), thay lời cũ tương ứng của T-090 | §8.4 |
| 2026-09-25 | Chủ quán trả lời B18–B20/B22: kiểm lại cuối buổi, đồ chưa bán hết, người ghi sự cố và không cần giá vốn một suất (T-090) | §8.4 |
| 2026-09-25 | Chủ quán bổ sung hàng mua và đơn vị mua, nhịp mua, người mua và nguồn mua qua B11–B17; làm rõ mộc nhĩ, túi chữ T; xác nhận trả ngay/ghi nợ và tin nhắn, chưa chốt kỳ trả nợ (T-089) | §8.4 |
| 2026-09-28 | Chủ quán trả lời U-062 và U-060 (T-118): **chỉ chủ quán** đổi mã QR của bàn, đổi khi quán bị hack; **POS** khai và cập nhật số người thực tế đang làm ở quán. U-058 nhận lại lời cũ, vẫn mở | §6 quy tắc 2 · §8.6 |
| 2026-09-30 | Chủ quán trả lời năm câu (T-124): **tạm ứng, thưởng** và **điện, nước, wifi, xăng xe** đều lấy **từ két bán hàng** (U-067 · U-066); một lần chấm công là **một ô *có đi làm* do chủ quán tick** (U-065 — va với `C31` ở vế người bấm, mở U-069); đồ đã làm của đơn huỷ mà không bàn nào chờ thì **POS ghi chú bánh làm sai** (U-064); khách nợ **được trả dần**, POS ghi tổng nợ, ngày giờ trả và số còn thiếu (U-063). U-058 nhận lại lời cũ lần thứ tư, vẫn mở | §8.7 · §8.10 · §5.4 · §6.14 |
| 2026-09-30 | Chủ quán trả lời U-069 (P2A-03): **chủ quán tick hết** ô *có đi làm*, nhân viên không bấm — thay `C31` ở vế người đánh dấu; **mỗi người mỗi ngày một ô** | §8.7 |
| 2026-09-30 | Chủ quán trả lời U-070 và U-068 (P2A-03, lượt hai): ô tick nhầm được **huỷ bằng nút huỷ, có phần ghi chú để kiểm lại**; *thời gian nhập* ở mục tổng quan là **lúc hàng mua về**. Mở U-071 (ghi chú huỷ có bắt buộc không, ai được bấm huỷ). U-058 nhận lại lời cũ lần thứ năm, vẫn mở | §8.7 · §8.4 |
| 2026-10-01 | Tiền trả điện, nước, wifi, xăng xe, tạm ứng và thưởng **rời két trong ngày, trước lúc đếm két cuối ngày** — không lấy từ tiền cuối buổi mang về (chủ repo trả lời trong phiên T-125, chọn trong phương án có sẵn). Khoản ấy trừ vào két của ngày bán nào thì chưa nói, mở U-072 | §8.10 · §8.7 |
| 2026-10-09 | **"Đã bưng ra bàn" bấm theo số cái từng thứ, cho một bàn** (trả lời **S-5**, P3-10) — nguyên văn *"pos sẽ bấm số lượng hàng hoá đem ra sau đó pos sẽ bấm đã bưng ra bàn"*; vế *đếm theo gì, cho ai* chọn trong phương án có sẵn: *"số cái từng thứ, cho 1 bàn"*. *Thứ tự đánh dấu khi bàn đã làm dư, và đơn không bàn bấm thế nào, là suy ra ⇒ ADR-090 Sửa đổi* | §5.4 |
| 2026-10-09 | Chủ quán trả lời bảy câu (T-139), chủ repo chuyển lời trong hội thoại và chọn thêm ba vế trong câu hỏi có sẵn phương án: đơn đặt trước qua điện thoại **không làm ngay**, máy **nhắc POS và bếp trước giờ khách cần 20 phút và 10 phút** (U-077); **mọi đơn mang đi được nợ, người đi giao ghi nợ tại chỗ, kèm ghi chú cho chủ quán** (U-076); **chọn tên** để cho máy biết mình là ai (U-075); **chủ quán sửa** số đếm két đã đối soát (U-074 — mở U-078 cho vế đối soát lại); **chỉ chủ quán bấm đối soát xong, mọi ngày, ngày lệch phải ghi giải thích** (U-073); khoản rời két trừ vào **ngày người ghi khai** (U-072); **ghi chú huỷ ô chấm công bắt buộc, chỉ chủ quán huỷ** (U-071) | §5.2 · §6.14 · §6.10 · §8.7 · §8.8 · §8.10 |
| 2026-10-10 | Chủ quán trả lời **U-078** (T-145), chủ repo chuyển nguyên văn trong hội thoại: *"cần bâms đối soát lại và ghi thêm lý do"* — sửa số đếm của ngày đã đối soát xong thì **bấm đối soát xong lại** và **ghi lý do sửa**. *Sửa mở lại ngày ấy, dấu cũ giữ làm vết* là cách đọc của phiên | §6.10 |
| 2026-10-12 | Chủ quán trả lời **U-079** (T-173), chủ repo chuyển lời: *"từ món kèm bàn và mang đi bán như nào nhập như thế"* — nhập bù gõ lại từng món kèm bàn hoặc mang đi; chủ repo chọn trong câu hỏi có sẵn phương án: giá lúc bán trên giấy. Cùng lượt **U-058** đóng bằng lời chọn: giảm giá cả đơn có trong bản đầu, không trần, không bắt lý do | §6.11 · §8.9 |
| 2026-10-14 | Chủ quán trả lời bảy câu (T-180), chủ repo chuyển lời trong hội thoại và chọn trong câu hỏi có sẵn phương án ba vế: **đơn web báo về quầy bằng sự kiện SSE**, thay Telegram (U-080); trang tổng kết **cho tất cả thông tin** — KPI doanh thu, món bán chạy, hiệu suất nhân viên, cảnh báo sắp hết (U-081, mở U-087); chủ quán **cần thêm · xoá món, danh mục, combo, topping** (U-082, *lời chọn*); **mỗi người làm một tài khoản, mật khẩu riêng** — *lời chọn*: thay U-075 hoàn toàn (U-083, mở U-088, **ADR-104**); **có** giao việc (U-084, mở U-089); chi phí marketing là **một khoản chi** của mảng tài chính (U-085); **có** hướng dẫn và theo dõi đào tạo (U-086, mở U-090) | §1 · §8.6 · §8.7 · §8.8 · §8.9 · §8.10 |
| 2026-10-14 | Chủ quán trả lời lượt hai (T-182), chủ repo chuyển lời và chọn trong câu hỏi có sẵn phương án ba vế: báo cáo tổng kết **theo ngày**; hiệu suất nhân viên **theo đề xuất của Claude, chủ repo duyệt** (U-087); máy **tự cảnh báo sắp hết, báo POS kiểm tra** — lật một phần U-045, ngưỡng còn mở; **người làm tự đăng ký, chủ quán duyệt, tự đặt mật khẩu, Gmail để đặt lại khi quên, đăng nhập ở quầy là mốc đổi người** (đóng U-088); **chỉ chủ quán và POS giao việc** (U-089); hướng dẫn là **chữ, ảnh, video theo việc** (U-090) | §8.4 · §8.6 · §8.7 · §8.8 |
| 2026-10-14 | Chủ quán trả lời lượt ba (T-183): **chủ quán và POS tạo, sửa, xoá việc giao và đánh dấu xong** (đóng U-089); **chủ quán hoặc POS ghi nhận xét và đánh giá người làm làm được việc hay chưa** (đóng U-090); hàng về thì **nhập khối lượng theo đơn vị riêng của từng thứ**, mỗi ngày có người **nhập lượng đã dùng**, máy tự trừ ra phần còn lại (U-087 — vế ngưỡng sắp hết vẫn mở) | §8.4 · §8.7 |
| 2026-10-14 | Chủ quán trả lời lượt bốn (T-185): máy **nhắc POS kiểm tra khi phần còn lại xuống dưới một tỉ lệ của khối lượng lần nhập gần nhất**; *lời chọn* của chủ repo: **mỗi nguyên liệu một tỉ lệ, chủ quán đặt, mặc định 20%** (đóng U-087; sửa I-025 vế 3) | §8.4 |
| 2026-10-14 | Chủ repo trả lời lượt năm trong hội thoại (T-187): hướng dẫn công việc gắn **từng việc được giao** (đóng U-091); **giá combo đặt riêng** (đóng U-092); **chi phí marketing trả bằng tiền riêng** (đóng U-093) | §8.7 · §8.9 · §8.10 |
| 2026-10-14 | Chủ repo trả lời trong hội thoại (T-188): phụ thu tuỳ chọn trong combo **cộng thêm** vào giá combo; giá combo **không đổi giữa buổi**; duyệt **ADR-074** (lát khoản chi `P2A-05`) | §8.9 |
| 2026-10-15 | Chủ repo trả lời lượt sáu trong hội thoại (T-192): **chỉ chủ quán ghi khoản chi** (đóng U-095); mức nhắc sắp hết **theo từng thứ, chủ quán ghi** — xác nhận vế *lời chọn* của lượt bốn, mặc định 20% đứng nguyên | §8.10 · §8.4 |
| 2026-10-15 | Chủ repo trả lời lượt bảy trong hội thoại (P3A-06): giá mỗi combo **chủ quán tự đưa**; khách chọn nhân **riêng từng món** trong combo; phụ thu trong combo **chủ quán đặt theo từng món của combo**, không đếm +1.000 mỗi phần; mở U-096 | §8.9 |
| 2026-10-15 | Chủ repo trả lời lượt tám trong hội thoại (P3A-11), chọn trong câu hỏi có sẵn phương án: lựa chọn chưa đặt mức trong combo **cộng 0đ** (đóng U-096); món nhiều suất trong combo **mỗi suất chọn nhân riêng**; mức phụ thu **cộng mỗi suất một lần**; mức phụ thu trong combo **khoá như giá combo** — chỉ đổi ngoài giờ bán | §8.9 |
| 2026-10-16 | Chủ quán trả lời năm câu của mục tổng quan (T-198), chủ repo chuyển lời trong hội thoại và chọn trong câu hỏi có sẵn phương án bốn vế: khách đang phục vụ **đếm bằng số bàn** (U-097); tiến độ là **số bánh đã ra so với số bánh tối thiểu chủ quán nhập mỗi ngày** (U-098); tạm tính **cộng giá các phần đã ra bàn** (U-099); mang đi và giao hàng **có** tính, bày **tách online · offline** (U-100, mở S-10); **thiếu người** so với **số người tối thiểu chủ quán nhập mỗi ngày**, **thiếu món** là món đã ra ít hơn khách đặt (U-101) | §8.6 |
| 2026-10-19 | Chủ repo chọn trong hội thoại (T-210): topping là **thêm lựa chọn vào nhóm có sẵn**; chủ quán **tích** lựa chọn mới có cho chọn nhóm khác (lượng nhân) không; phụ thu **như lựa chọn cũ** (mỗi phần nhận nhân); **ẩn có lý do, bật lại được** | §8.9 |
| 2026-10-19 | Chủ repo trả lời trong hội thoại (T-205, hai vế của U-094): địa chỉ *"ngõ 332 hoàng công chất số 14b6"*, mở *"tất cả các ngày trừ tết âm lịch từ 6-10h30"*. Hỏi lại vì lệch §1 (06:00–11:00) — chủ repo chọn **giữ 06:00–11:00**; ngày nghỉ Tết chọn **mỗi năm chủ quán báo**. *Lời chọn:* phường, quận **Phú Diễn, Bắc Từ Liêm, Hà Nội** là chữ Claude viết sẵn trong phương án *"Chưa có tên miền"*, chủ repo chọn phương án ấy — chưa ai gõ ra | §1 |
| 2026-10-19 | Chủ repo chọn trong hội thoại (T-204): chưa có lần nhập hoặc lần nhập gần nhất ghi 0 ⇒ **luôn nhắc POS kiểm tra**; dùng trước lần nhập đầu mà đã có lần nhập ⇒ **so tỉ lệ như thường** (đóng U-102) | §8.4 |
| 2026-10-21 | Chủ repo chọn trong hội thoại (`P4-10`): lúc quán tạm dừng, web hiện **câu trung tính kèm hotline**; lúc quán mất kết nối, dòng thông báo **mời gọi hotline, không nói lý do kỹ thuật** — cả hai là *lời chọn*, chữ do Claude viết sẵn trong phương án | §6.8 · §6.11 |
| 2026-10-21 | Chủ repo xác nhận trong hội thoại: với đơn **giao tận nơi**, quầy bấm *"đã ra bàn"* **lúc đơn rời quán — cùng mốc quầy đã bấm để đưa đơn sang `Đang giao`** (đóng **S-6**, suy ra 2026-09-04 đúng) | §5.4 · §6.7 |
| 2026-10-21 | Chủ repo chọn trong hội thoại (T-224, chốt thiết kế trang Vận hành): **thanh toán một bàn chỉ thu tiền các phần đã ra bàn**, phần chưa ra bị bỏ khỏi hoá đơn (*lời chọn*; vế bếp dừng làm và phạm vi áp ⇒ **U-103**); bấm *"đã đem ra"* trên trang ấy **vẫn là người đứng quầy** (giữ S-5); xác nhận **bàn sắp phục vụ** = đã gửi lượt gọi mà chưa phần nào ra bàn, và *đã đem ra* = đã bưng ra bàn | §5.4 · §6.1 |
| 2026-10-22 | Chủ repo chọn trong hội thoại (T-227, đóng **U-103**): lúc thanh toán một bàn, phần **chưa ra** bị **huỷ, bếp dừng làm**; luật *chỉ thu phần đã ra* áp cho **mọi** lần đóng phiên bàn, không riêng trang Vận hành; suất ra dở (combo hay món nhiều thành phần mới ra một phần) **không thu suất đó** | §6.1 |
| 2026-10-23 | Chủ repo chọn trong hội thoại (T-242): **giò bán rời 9.000, không chọn nhân** (đóng **S-9**, suy ra 2026-09-08 đúng); thêm **ba dòng *bánh trứng bán rời*** chín · tái · vàng, một quả trứng, giá như thành phần §4.2; menu chia **Món lẻ** (trên) và **Combo** (dưới); combo "Đầy đủ" **giữ luật cũ, không kèm canh** | §4.3 · §4.5 · §4.8 · §4.9 |
| 2026-10-18 | Chủ repo trả lời ba vế thi công của mục tổng quan (T-199): tạm tính phần thuộc combo **không tính giá thành phần**; *bánh* của tiến độ là **bánh cuốn và bánh trứng**; **offline là bán hàng tại quán** (đóng **S-10**, suy ra 2026-10-16: *offline* gồm cả giao hàng đặt qua điện thoại — lời mới hẹp hơn: chỉ tại quán) | §8.6 |
| 2026-10-24 | Chủ repo trả lời `U-104` trong hội thoại (T-243): **món đã ngừng bán được bán lại**, và bán lại là **giữ món cũ** — cùng tên, cùng thành phần, cùng lịch sử | §8.9 (*bán lại món đã ngừng*) |
| 2026-10-25 | Chủ repo duyệt thiết kế T-244 và giao T-250 (phần a) trong hội thoại: bảy suất *Đầy đủ · Suất giò · Suất trứng* chuyển khỏi `menu_item`, dựng lại thành **`menu_combo` thật** ghép từ *Bánh cuốn · Bánh trứng · Giò bán rời*, **mỗi suất con chọn nhân riêng**; §4.3 · §4.5 · §4.8 (ca 1–14) không đổi — giá combo và mức phụ thu theo món là **hệ quả** của §4.6 khi tổ hợp cùng nhân. Ca 15 trộn nhân vào §4.8 ở T-251 cùng mở rộng parser `seed.pl --price-cases-tsv`. Xem **ADR-129** | §4.9 · §8.9 (lượt bảy · lượt tám) |
| 2026-10-25 | Claude thêm **ca 15 §4.8** cùng lượt lead T-251: *Combo Đầy đủ chín · Bánh cuốn=Thịt Thường · Bánh trứng chín=Chay ⇒ 29.000* (26.000 + 3 × 1.000). Parser `seed.pl --price-cases-tsv` ở worktree /private/tmp/t251 đã khớp 15/15 trên fixture rút gọn (log `/private/tmp/t251-price-run.log`); hình token: `Bánh cuốn=Nhân:Thịt\|Bánh trứng chín=Nhân:Chay\|Bánh cuốn=Lượng nhân:Thường`. Ca này canh chỗ dễ hỏng duy nhất của *combo thật*: trộn nhân giữa hai suất con cùng combo. **Hợp đồng với chủ quán** — ADR-129 là nền thiết kế, dòng này là ca kiểm | §4.8 |
| 2026-10-26 | Chủ repo chốt trong hội thoại (T-255): **canh bánh cuốn có nhóm lựa chọn *Rau*** — *không rau · ít rau · nhiều rau*, cả ba **0đ**, mặc định **ít rau**, nhóm **chỉ** gắn cho canh. §4.8 thêm cột *Rau*, ca 13 chọn *ít rau*, thêm ca 16 (*không rau* ⇒ 0) và ca 17 (*bánh cuốn + ít rau* ⇒ từ chối) | §4.4 · §4.6 luật 8 · §4.8 |
| 2026-10-27 | Chủ repo chuyển lời chủ quán trong hội thoại (T-262) và chọn trong câu hỏi có sẵn phương án: đăng nhập bằng **số điện thoại hoặc Gmail gõ vào ô, kèm mật khẩu** (không OTP, không nút Google) cho người làm, chủ quán **và khách**; đăng ký khai **một trong hai**; khách đăng nhập **tuỳ chọn**, **không chờ duyệt**, được **xem lại đơn** và **nhớ tên, số điện thoại, địa chỉ giao**. Thay vế 3 lượt hai §8.8 ở chỗ *đăng nhập bằng gì*; mở `U-105` … `U-108`. Xem **ADR-131** | §8.8 (lượt ba) |
| 2026-10-28 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-267): **khách** đăng ký và đăng nhập được bằng **nút Google** ở trang khách; người làm và chủ quán không có nút ấy. Thay vế 1 lượt ba §8.8 ở chỗ *không phải nút Google*, chỉ cho khách. Xem **ADR-132** | §8.8 (lượt bốn) |
| 2026-10-29 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-270): Gmail **khách** tự gõ lúc đăng ký được **xác nhận qua thư**, link **24 giờ**; khách **dùng được ngay**, Gmail **chờ xác nhận** tới khi bấm link; **chỉ khách**. Xem **ADR-133** | §8.8 (lượt năm) |
| 2026-11-01 | Chủ repo trả lời `U-111` hai lượt trong hội thoại (T-278): *"cho đang kí bằng gmail không cần duyệt"* rồi *"Dùng ngay như khách; chủ quán cấp quyền làm việc khi cần"*; chủ repo mở nút Google cho **cả hai trang** (`/dang-nhap` và `/khach/dang-nhap`). Thay vế 1 lượt bốn ở chỗ *"chỉ trang khách"*; Google không tự tạo tài khoản `account`, Gmail chưa có vai làm việc đi về không gian khách. Xem **ADR-135** | §8.8 (lượt sáu) |
| 2026-11-01 | Chủ repo chọn trong câu hỏi có sẵn phương án (CHAT-01, lane chat): trạm *xác nhận* trên chat **chỉ là tin báo**, POS vẫn ghi tiến độ; chủ quán **không vượt** luật quầy qua chat; **việc chạm tiền không làm qua chat**; khách đặt qua chat **chỉ giao · đến lấy, không bắt đăng nhập**, không nhắn POS. Nhân viên dùng **điện thoại riêng**. Đóng `U-113` · `U-114` · `U-115` · `U-117`, hẹp `U-112`. Xem **ADR-136** | §8.11 |
| 2026-11-04 | Chủ repo chọn trong câu hỏi có sẵn (T-223): đơn **giao tận nơi** còn món bếp **chưa làm xong** thì **từ chối rời quán**, báo rõ món nào chưa xong (*lời chọn*, phương án do Claude viết sẵn). *Suy ra của Claude, nằm trong câu hỏi, chưa được nói riêng:* món đã làm xong được ghi *"đã ra bàn"* đúng lúc rời quán; món đã huỷ hoặc bỏ không chặn đơn rời quán | §5.4 · §6.7 |
| 2026-11-08 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-308): *"Duyệt và tích hợp T-308"* — xác nhận cách triển khai Codex viết cho lời 2026-11-06 *"chủ quán cũng cần nhận được đơn và có quyền điều hành"*: trên trang Vận hành chủ quán **duyệt hoặc từ chối** đơn *Chờ xác nhận*, ghi *đã ra bàn*, bấm **mở lại** nhận đơn; **trang Vận hành của chủ quán đang mở được tính là quán nhìn thấy đơn** (I-008). Huỷ đơn đã xác nhận, hoàn tiền, thu tiền vẫn chỉ ở quầy. Xem **ADR-097** *Sửa đổi* | §5.4 · §6 quy tắc 2 · 13 |
| 2026-11-08 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-311): *"Sửa chỗ hiện lỗi"* và *"Nói rõ đơn chưa gửi"* — khách bấm gửi bị từ chối vì ngoài giờ thì thấy *"Đơn chưa được gửi. Quán mở cửa 6h–11h sáng"* ngay sát nút đặt. Giờ bán 06:00–11:00 không đổi. *Suy ra của Claude:* giữ nguyên câu *"Quán mở cửa 6h–11h sáng"* làm vế sau | §6 quy tắc 8 |
| 2026-11-10 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-315, lượt chín *Sửa combo*): đổi món hoặc số suất trong combo **chỉ ngoài giờ bán**; ảnh combo **tải lên từ máy**, trang khách hiện ảnh ấy; giá khi sửa combo là **giá combo + mức phụ thu theo món**, không giá riêng từng món (`U-092` đứng nguyên) | §8.9 |
| 2026-11-22 | Chủ repo trả lời trong hội thoại (T-363), phần lớn chọn trong câu hỏi có sẵn phương án: nguyên liệu ở Khoản chi và ở sổ nguyên liệu là **cùng một thứ**; trang Khoản chi **thay cả trang Kho lẫn trang Nguyên liệu**; ngày nhập **ghi riêng** trên khoản chi; số còn = **hiệu số máy tính**; máy **hiện ước tính còn dùng N ngày** (chỉ để xem); xoá nguyên liệu đã dùng = **ngừng dùng, giữ lịch sử**; thêm nguyên liệu kèm tiền **một lần bấm** (đóng U-120…U-125) | §8.10 · §8.4 |
| 2026-12-01 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-389): trang Tổng quan tổng kết **Hôm nay · Tuần này · Tháng này** (so kỳ trước cùng độ dài); người làm đếm **ngày công**; máy **gợi ý lượng mua** (chủ quán quyết, số ngày muốn đủ chủ quán đặt); đề xuất cải thiện máy viết theo **luật cố định** chủ quán duyệt (mở U-127, U-128) | §8.6 · §8.4 |
| 2026-12-03 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-394): chủ quán tick công **kèm giờ đến, không bắt buộc** (U-129); chủ quán **đánh giá từng người theo ngày · tuần · tháng, ba mức + nhận xét, chỉ chủ quán xem** (U-130); **ngày bắt đầu do chủ quán nhập, không lưu số điện thoại**; **sổ ghi chú riêng, chỉ chủ quán** | §8.7 |
| 2026-12-07 | Chủ repo chọn trong câu hỏi có sẵn phương án khi nghiệm thu `NV-13`: *"Cho tick bù mọi ngày đã qua"* — chủ quán tick công được cho mọi ngày đã qua. Lời này nằm trong bản nháp chưa commit ở `../lean_wt/NV-14`, tới 2026-12-25 mới vào sổ (T-564) | §8.7 |
| 2026-12-10 | Chủ repo trả lời trong hội thoại rồi chọn trong câu hỏi có sẵn phương án (T-435, đóng **U-107**, **U-108**, **U-126**): khách **tự đổi tên, số, Gmail** — số và Gmail kiểm trùng, đổi phải gõ mật khẩu, Gmail mới xác nhận qua thư; khách **tự xoá tài khoản**, máy giữ trong database ghi *chủ tài khoản đã xoá*, số và Gmail được đăng ký mới; mỗi tài khoản **nhớ tối đa 5 địa chỉ giao**, khách chọn một cái mặc định. Thay vế *nhớ một bộ* đang tạm dùng ở ADR-131 điểm 6 | §8.8 (lượt bảy) |
| 2026-12-10 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-436): xác nhận bốn cách đọc của lượt bảy (tên đổi tự do; xoá phải gõ mật khẩu và đăng xuất mọi máy; sửa ở form chỉ cho đơn ấy; xoá xong Google tạo mới được, Gmail mới qua thư); tài khoản không mật khẩu **bấm lại nút Google** thay mật khẩu; bỏ địa chỉ mặc định thì **địa chỉ cũ nhất** thành mặc định | §8.8 (lượt bảy) |
| 2026-12-10 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-436, đóng **U-134**): khách tự xoá tài khoản thì **trang chủ quán hiện thông báo bật lên** | §8.8 (lượt bảy) |
| 2026-12-10 | Chủ repo trả lời trong hội thoại (DKL-01, trang theo dõi đơn khách): đơn web bị từ chối/huỷ thì **cảm ơn khách, báo POS và chủ quán, một trong hai gọi điện cho khách**; *ai tới trước ăn trước* **áp cả cho đơn web**, kèm hai chức năng mới **đơn gấp** và **khách bận chưa lấy được ngay**; đơn đặt trước ghi **lượt đầu tiên** kèm nhắc giờ, tới lấy muộn thì **chuyển thành gấp** (mở U-135, U-136, U-137) | §6.24 |
| 2026-12-10 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-444, đóng U-135 · U-136 · U-137): đơn gấp do **quầy hoặc chủ quán** bấm, đứng đầu hàng và **được đếm** vào *lượt trước bạn*; đơn khách bận **tạm gác tới giờ hẹn**; đơn web bị từ chối/huỷ vào danh sách **Cần gọi lại** ở Vận hành, ghi người gọi và giờ gọi | §6.24 |
| 2026-12-10 | Chủ repo chọn trong câu hỏi có sẵn phương án (trang *Quản lý hôm nay*, lượt ba): thứ Bảy điền **số tiền của tuần đó** cho người trả theo tháng; máy **không tự nhắc** người làm chưa xác nhận giờ đến; giữ **năm ô thời tiết ở bước Cuối buổi**; nhịp trả **theo ngày / theo tháng thay "theo tuần"** của `C26` · `C33`, mức 3 đọc là **máy giữ số chủ quán điền, không tự tính lương** | §8.12 · §8.7 |
| 2026-12-11 | Chủ repo chọn trong câu hỏi có sẵn phương án (QLN-01, trang *Quản lý hôm nay*, lượt bốn): tiền công **chỉ là sổ ghi, không lấy từ két**; tuần vắt hai tháng thuộc **tháng của ngày thứ Bảy**; bố trí trạm **chỉ nhắc chữ theo luật**, không gợi ý tên; **không** xin tạm ứng trên app; **ghi âm làm luôn**, giữ tới khi xoá; nhắc nhanh gửi **mọi người làm** | §8.12 |
| 2026-12-14 | Chủ repo chọn trong câu hỏi có sẵn phương án (QLN-02, trang *Quản lý hôm nay*, lượt năm): gửi giờ đến lần nữa cho cùng người, cùng ngày thì **tin mới thay tin cũ**; thông báo mỗi giờ cho chủ quán **dừng khi xác nhận hoặc hết ngày làm** | §8.12 |
| 2026-12-10 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-442, duyệt ADR-158): đơn khách bận giữ tới **20 phút trước giờ hẹn**; tới lúc ấy vào hàng **theo giờ đặt**; dấu gấp **bỏ được**, có vết | §6.24 |
| 2026-12-11 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-445, duyệt ADR-159): *Cần gọi lại* gồm **mọi đơn web quán bỏ** (từ chối lúc chờ duyệt và huỷ sau khi nhận); mục **chỉ rời khi bấm *Đã gọi***; không nghe máy vẫn bấm *Đã gọi*, ghi *không nghe máy*; khối hiện **ở Vận hành và màn quầy** | §6.24 (lượt bốn) |
| 2026-12-13 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-463, *Sửa đổi 2026-12-13* của ADR-159): khối *Cần gọi lại* **chỉ ở trang Vận hành**, bỏ màn hàng chờ quầy `/quay`, vì người đứng quầy mở trang Vận hành từ T-468 | §6.24 (lượt bốn) |
| 2026-12-21 | Chủ repo nói (T-515): *"Theo luật đã có, mẻ do người đứng quầy bấm và do chủ quán bấm."* — chủ quán bấm *đã làm xong* theo mẻ mà không cần nhận ca; chủ repo chọn trong câu hỏi có sẵn phương án *"Mở cả cửa đọc"* để chủ quán đọc được việc bếp đang chờ. Lùi mẻ, chuyển, ghi bánh làm sai, cửa tiền không đổi. Xem **ADR-090** *Sửa đổi 2026-12-21* | §5.4 |
| 2026-12-22 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-525), hai câu T-515 để mở: *"Mở cả ba"* — chủ quán không nhận ca lùi mẻ, chuyển phần đã làm, ghi và huỷ ghi bánh làm sai; *"Mở cả hai"* — chủ quán không nhận ca tính tiền và thu tiền đóng phiên. Huỷ đơn, hoàn tiền, thu nợ và cửa tiền khác của quầy không đổi. Xem **ADR-090** *Sửa đổi 2026-12-22* | §5 · §5.4 |
| 2026-12-21 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-519, đóng **U-140…U-151**): nhận xét gắn vào **phiên bàn**, chỉ bán tại bàn; **khách chấm sao 1–5**, mỗi điện thoại một lượt, không cần đăng nhập; **chủ quán, người đứng quầy, nhân viên khác ghi chữ**; hạn **tới hết ngày bán**; **chủ quán và người đứng quầy xem**, nhân viên đọc lại dòng mình; chủ quán **ẩn có lý do**, không sửa | §5.5 |
| 2026-12-21 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-519, thấy ở T-516): **nước chấm cũng được ghi đem ra** ở bàn; chưa bấm thì là chưa ra | §6 quy tắc 6 |
| 2026-12-23 | Chủ repo trả lời trong hội thoại (T-530): Tổng quan cho thấy một ngày bán và tổng kết của ngày ấy, bỏ khối *N việc cần để ý*; **phải mua ngay** là thứ còn dùng dưới 1 ngày; phần tuần và tháng không cần thu gọn. Luật đề xuất theo ngày và cách tính món cho mai: dòng dưới | §8.6 |
| 2026-12-23 | Chủ repo chọn trong câu hỏi có sẵn phương án (T-531, đóng **U-152**, **U-153**): duyệt **cả bảy** luật đề xuất theo ngày; bàn đợi từ **10 phút** còn thiếu món thì nhắc; món nên chuẩn bị cho mai là trung bình **bốn ngày cùng thứ gần nhất**; bốn thứ trang cũ có mà bản v3 không có chỗ bày thì **dời vào ngăn** | §8.6 |
| 2026-12-23 | Chủ repo nói trong hội thoại (T-532): Tổng quan đưa **nguyên liệu và con người lên đầu**; mỗi người có giờ quán hẹn đến · giờ thực đến · giờ quán hẹn về · giờ thực về và **tiền công theo giờ, mỗi người một mức khác nhau**; tiền chi cho nguyên liệu, **lời lãi trong ngày**, phần trăm từng khoản. Cách tính: dòng dưới | §8.6 |
| 2026-12-23 | Chủ repo trả lời trong hội thoại rồi chọn trong câu hỏi có sẵn phương án (T-533, đóng **U-154**, **U-155**): công theo giờ tính **từ giờ thực đến tới giờ thực về**, làm thêm **cùng mức mỗi giờ**; **máy gợi ý, chủ quán điền** số; lãi ngày trừ nguyên liệu theo **lượng đã dùng**; điện, nước, wifi **chia đều theo ngày, tạm theo tháng trước**, và có tổng tháng | §8.6 |
| 2026-12-24 | Chủ repo trả lời trong hội thoại (T-554), nguyên văn *"có"*: lãi ngày trừ cả **tiền thưởng, tiền marketing và đồ mua không theo dõi số lượng**; marketing vẫn là tiền riêng, không rời két. Khoản chi lớn trừ một ngày hay chia nhiều ngày thì hỏi tiếp ở dòng dưới (**U-156**) | §8.6 |
| 2026-12-24 | Chủ repo chọn trong câu hỏi có sẵn phương án (TQ3-17, đóng **U-156**): khoản chi lớn **chọn số ngày chia khi ghi**, để trống thì trừ hết ngày chi; số tiền công của cả tuần **chia lại cho các ngày theo giờ làm**; xăng xe và **mọi loại chi khác đều trừ** vào lãi ngày; giờ quán hẹn về **gửi cùng giờ đến**, xác nhận một lần | §8.6 |
| 2026-12-25 | Chủ repo nói trong hội thoại rồi chọn trong câu hỏi có sẵn phương án (T-548): **trang đăng nhập riêng cho nhân viên**, trang mặc định `/dang-nhap` là của **khách**; Google chưa gắn bấm ở trang nhân viên thì **gửi yêu cầu chờ duyệt**; người có tài khoản mật khẩu **tự gắn** Google sau khi đăng nhập; Google ở trang nhân viên **đứng quầy được**. Thay ba vế của lượt sáu | §8.8 (lượt tám) |
| 2026-12-25 | Chủ repo nói trong hội thoại (T-571): trang **Quản lý hôm nay** phải đơn giản, gom tập trung, có Ẩn/Hiện như Vận hành; xem bản mẫu sáu khối rồi nói *"duyệt bản này, làm backlog làm trang thật đi"*. Thay vế *tuần và tháng không cần thu gọn* của 2026-12-23 | §8.6 điểm 20, 21 |
| 2026-12-25 | Chủ repo trả lời trong hội thoại (T-566, đóng **U-157**): Google đã gắn vào tài khoản người làm thì **chủ quán và chính người ấy đều gỡ được** | §8.8 (lượt tám điểm 5) |
| 2026-12-26 | Chủ repo trả lời trong hội thoại (T-578, đóng **U-159**, **U-160**, **U-161**): **tiền thuê nhà và công của chủ quán trừ vào lãi**; nhận các đề xuất còn lại: sáu góc nhìn và mốc *Để ý*, đóng ngày quên đếm két với ghi chú, ai đếm két, ghi nợ mối và chứng từ, nhắc việc định kỳ | §8.6 điểm 26–31 · §8.10 |
| 2026-12-26 | Chủ repo nhận đề nghị của Claude trong hội thoại (T-579, đóng **U-162**): **mốc lãi 20%** tiền bán, sau khi trừ tiền thuê nhà và công của chủ quán, thay mốc 30% | §8.6 điểm 24, 32 |
| 2026-12-28 | Chủ repo trả lời trong hội thoại (T-582, đóng **U-158**): yêu cầu đăng ký làm việc bị **từ chối nhầm** thì chủ quán **duyệt lại**; lúc từ chối **ghi lý do** | §8.8 (lượt tám điểm 6) |
| 2026-12-28 | Chủ repo trả lời trong hội thoại (T-581, đóng **U-164**, **U-166**, **U-167**): khách mới quét mã ở bàn chưa tính tiền thì **vào hàng chờ của bàn**, tính tiền khi quầy xác nhận khách trước đã trả; **khách gọi thêm trước khách mới**; khách ngồi bàn **chỉ chọn và đặt món**; khách đổi bàn thì **quán huỷ bàn cũ**, khách quét mã bàn mới; bàn bỏ quên từ hôm trước **báo đỏ cho người đứng quầy và chủ quán** | §6.13 · §6.16 · §6.24 · §6.25 |
| 2026-12-28 | Chủ repo nhận bốn đề xuất trong hội thoại (T-584, đóng **U-165**, **U-168**, **U-169**): bàn bỏ quên mà khách đã trả thì tiền tính vào **ngày đóng, kèm ghi chú**; không ai nhớ khách là ai thì ghi **quán mất khoản ấy, kèm lý do**; đổi bàn khi đã ra món thì **thu ngay phần đã ra** rồi huỷ bàn cũ; nút của một bàn **chỉ ở thẻ bàn** (bố cục, ADR-188) | §6.16 · §6.25 |
| 2026-12-29 | Chủ repo nhận ba đề xuất trong hội thoại (T-587, đóng **U-171**, **U-172**, **U-173**): quán có **bài học chung cho cả vị trí, có link YouTube**, việc giao trỏ tới bài có sẵn; **người học đọc được lời nhận xét của bài mình học**; **chỉ chủ quán thêm, sửa, ẩn bài học** | §8.7 |
| 2026-12-29 | Chủ repo nhận ba đề xuất trong hội thoại (T-590, đóng **U-175**, **U-176**, **U-177**): nhóm trang soạn menu còn **bốn trang**, *Danh mục* nằm trong *Sản phẩm* (bố cục); **chủ quán tự xếp thứ tự** danh mục và món trên menu khách, combo vẫn dưới món lẻ; **combo và danh mục đã ẩn thì hiện lại được**, có lý do | §8.9 |

### 7.2 Chỗ suy ra chưa xác nhận — **hai mục, tính tới 2026-10-23**

Mục này giữ những chỗ được **suy ra** từ luật đã chốt chứ không phải lời chủ quán nói thẳng. Bốn
mục S-1–S-4 từng nằm đây đều đã được chủ quán xác nhận và đã lên §7.1; còn **hai** mục chưa xác
nhận (đếm lại 2026-10-23) — ~~**S-5**~~ (2026-09-01, T-039; **có lời 2026-10-09**, xem bảng) · ~~**S-6**~~ (2026-09-04, T-055; **có lời 2026-10-21**, xem bảng) · **S-7** (2026-09-04, T-056) ·
**S-8** (2026-09-08, T-068) · ~~**S-9**~~ (2026-09-08, T-069; **có lời 2026-10-23**, xem bảng). ~~**S-10**~~ (2026-10-16, T-198) có lời 2026-10-18, đã lên §7.1.

S-5 và S-6 sinh ra cùng một kiểu: chủ quán trả lời **ai bấm**, và câu hỏi còn một vế **bấm theo gì
/ bấm lúc nào** mà lời ấy không chạm tới. **S-7 là kiểu thứ hai**: chủ quán trả lời về **cả ngày**
(*"chỉ bán buổi sáng"*), và chỗ suy ra là việc đọc câu ấy thành một mệnh đề về **một buổi**.
**S-8 là kiểu thứ ba**: chủ quán trả lời **từng vế của câu hỏi theo thứ tự câu hỏi đưa ra**, và
chỗ suy ra là việc đọc trật tự ấy thành một mệnh đề *cả ba vế cùng nằm trong một chỗ*. **S-9 là
kiểu thứ tư, và là kiểu nguy hiểm nhất vì nó ra một CON SỐ TIỀN**: luật tính giá đã chốt cho ra
đúng một đáp số, nên đáp số ấy trông như một fact — nhưng chủ quán chưa từng đọc nó. **S-1** ngày
2026-08-30 là cùng kiểu, và hỏi ra thì đúng; điều đó không làm kiểu này an toàn, nó chỉ cho thấy
hỏi là rẻ — **S-9 hỏi ra 2026-10-23 cũng đúng**.

⚠️ Con số *hai* ở tiêu đề là **phép đếm của phiên, không phải một quyết định** — đếm lại ở bảng dưới
chứ đừng tin câu này (`work/findings.md` **F-003** · **F-018**).

| Chỗ suy ra | Hỏi ngày | Lời giải | Nay ở |
|---|---|---|---|
| **S-1** — phụ thu suất trứng ×5 hay ×4 | 2026-08-30 | **×5**, suất trứng nhân thường = 25.000 | §4.3 · §4.6 |
| **S-2** — hai trường liên hệ bắt buộc | 2026-08-30 | **đúng**, số điện thoại và địa chỉ giao | §6.5 |
| **S-3** — hoàn tiền phải ghi vết, ai ghi | 2026-08-30 | **người đứng quầy** vừa quyết vừa ghi | §6.4 |
| **S-4** — *"đã làm xong, còn ở bếp"* có phải một con số riêng | 2026-08-31 (hỏng) → **2026-09-01** | **có** — bánh nằm chờ thật; bảng quầy **bốn** con số, **người đứng quầy bấm** | §5.4 |
| **S-5** — *"đã bưng ra bàn"* bấm theo **đơn vị nào** | 2026-09-01 → **2026-10-09** | **số cái từng thứ, cho một bàn** — POS nhập số rồi bấm. Suy ra cũ *theo bàn, không theo mẻ* đúng; vế *theo số cái* là lời mới | §5.4 |
| **S-6** — với đơn **giao tận nơi**, quầy bấm *"đã ra bàn"* **lúc nào** | 2026-09-04 → **2026-10-21** | **lúc đơn rời quán — cùng mốc quầy đã bấm để đưa đơn sang `Đang giao`** (chủ repo 2026-10-21; suy ra cũ đúng). Cửa rời quán hôm nay còn từ chối — sửa ở `T-223`; còn món chưa làm xong thì vẫn từ chối (chủ repo chọn 2026-11-04, T-223). *Suy ra cũ:* **lúc đơn rời quán** — cùng mốc quầy đã bấm để đưa đơn sang `Đang giao` (§6.7, chốt 2026-09-01 trả lời U-023), vì quầy chỉ nhìn thấy suất ấy tới lúc đó. Chủ quán 2026-09-04 mới chỉ nói **ai** bấm (*"pos"*, U-031), chưa nói **lúc nào**. ⇒ Nếu suy ra này sai thì mốc *"đã ra bàn"* của đơn giao nghĩa là **tới tay khách**, và quầy phải chờ người đi giao báo về mới bấm được | §5.4 · §6.7 · `docs/product/0-ba/ban-hang/05-vong-doi.md` §5.2 |
| **S-7** — cửa sổ **06:00–11:00** của §1 có phải **đúng một buổi bán** | **2026-09-04**, chưa hỏi | *suy ra:* **có** — chủ quán nói *"quán chỉ bán buổi sáng"* (`A1`) và *"cứ đến giờ là bán"* (`A2`), nên cửa sổ giờ duy nhất quán có cũng là buổi duy nhất quán bán. Chủ quán **không** đọc ra một mốc bắt đầu và một mốc kết thúc của *buổi*; hai câu ấy nói về **cả ngày** chứ không nói về một buổi trong nhiều buổi. ⇒ Nếu suy ra này sai thì có buổi thứ hai ngoài 06:00–11:00, và §6.23 · **ADR-038** · **I-021** đều phải viết lại | §1 · §6.23 · **ADR-038** |
| **S-8** — mục tổng quan §8.6 có bày **cả ba** đường của vế *"còn thiếu gì"* (nguyên liệu · người · món) không | **2026-09-08**, chưa hỏi | *suy ra:* **có** — chủ quán trả lời đúng ba vế câu hỏi đã đưa ra, theo thứ tự ấy (*"nguyên liệu và con người đã có, đối với menu…"*), nên ba vế được đọc là ba thứ mục tổng quan bày. Chủ quán **không** nói thẳng *"mục tổng quan hiện cả ba"*, và chữ *"đã có"* cũng có thể chỉ nghĩa là *hai thứ ấy hệ thống ghi ở đâu đó rồi*. ⇒ Nếu suy ra này sai thì §8.6 hàng 7 chỉ còn **một** đường (nguyên liệu), và §4.9 vẫn đứng nguyên vì nó là **menu**, không phải một dòng của mục tổng quan | §8.6 · §4.9 |
| **S-9** — giá một chiếc **giò bán rời** có đúng bằng **9.000** không | 2026-09-08 → **2026-10-23** | **đúng** — chủ repo chọn *"9.000, không chọn nhân"* (T-242); suy ra cũ đúng | §4.3 · §4.8 ca 12 |

Mục này **không xoá** kể cả khi rỗng: chỗ suy ra tiếp theo phải nằm ở đây, tách khỏi §7.1
(`work/findings.md` F-004). Thấy dòng nào trong repo còn nói *"§7.2 rỗng"* ⇒ đó là pointer cũ, sửa
đi — nó đúng trong khoảng từ lúc S-4 có lời giải tới lúc S-5 mở ra, cùng ngày **2026-09-01**.

**S-4 phải hỏi hai lần, và lần đầu hỏng — bài học ở lại đây kể cả khi câu hỏi đã đóng.** Ngày
2026-08-31 câu hỏi là: *"Bếp đã tráng xong 6 cái bánh của bàn 5 nhưng mới bưng ra 3 cái. Bảng ở
quầy lúc đó hiện bàn 5 còn thiếu 3 hay đã đủ?"* — chủ quán trả lời **"tôi không hiểu"**. Câu ấy
bắt người biết rõ cái quán đi trả lời một câu về **mô hình dữ liệu**. Ngày 2026-09-01 hỏi lại về
**cái quán** — *"từ lúc bếp tráng xong một cái bánh đến lúc nó đặt xuống bàn khách, có khi nào nó
phải nằm chờ không?"* — chủ quán trả lời ngay, và còn tự kể ra ba lý do nằm chờ mà không ai gợi ý.

⇒ **Hỏi về cái quán thì được trả lời; hỏi về cái bảng trong máy thì không.** Đó là luật cho mọi
câu kiểm chứng viết sau này, không phải một mẩu chuyện riêng của S-4 (`docs/decisions.md` ADR-009,
`work/findings.md` F-004).

**Câu thứ hai của S-4 lại là một câu về máy — và lần này trả lời được**, vì lúc hỏi nó, cái quán
đã có sẵn câu trả lời cho vế nghiệp vụ: *"anh đã bỏ nút bấm ở bếp rồi, vậy ai nói cho máy biết món
đã xong?"* Câu hỏi về máy **đứng được** khi nó hỏi *ai làm việc đó ở quán*, chứ không hỏi *bảng
nên hiện con số nào*.

### 7.3 Quy tắc cho phiên sau

Khi chủ quán chốt thêm điều gì: ghi vào đúng mục nghiệp vụ (§1–§6) **trước**, rồi thêm một dòng vào
bảng §7.1 với ngày. Đừng để một quyết định chỉ sống ở §7 — mục này là nhật ký, không phải nơi tra
cứu quy tắc.

**Chốt về mảng QUẢN TRỊ (admin) thì mục nghiệp vụ của nó là §8, không phải §1–§6.** §1–§6 nói về
việc **bán hàng**; nguyên liệu, con người và tài chính là mảng khác và có mục riêng. Dòng nhật ký
vẫn vào §7.1 như mọi lời chốt khác, cột *Ghi ở* trỏ §8. Trộn dữ kiện admin vào §1–§6 là làm hỏng cả
hai mục cùng lúc.

Nếu một mục ở §7.2 được chủ quán xác nhận hoặc bác bỏ, chuyển nó lên §7.1 kèm ngày và xoá khỏi
§7.2 — **và trong cùng lần sửa đó, `grep -rn` cả repo tìm những chỗ đang nói mục ấy "chưa xác
nhận" rồi sửa nốt.** Một mục chỉ được nằm ở §7.2 chừng nào **chưa ai hỏi**. Cả ba mục đầu tiên
(S-1, S-2, S-3) đã đi qua đúng đường này ngày 2026-08-30.

---

## 8. Mảng QUẢN TRỊ (admin) — mục riêng, không trộn vào §1–§7

**Mục này là chỗ duy nhất giữ dữ kiện của mảng quản trị.** §1–§6 nói về việc **bán hàng** — bàn,
đơn, giá, bếp, thu tiền. Mục này nói về việc **chạy cái quán**: nguyên liệu, con người, tiền vào
tiền ra. Hai mảng đứng riêng vì chúng đổi vì hai lý do khác nhau, và một mục phục vụ hai lý do thì
sai với ít nhất một trong hai.

### 8.1 Ranh giới: ba mảng nằm TRONG phạm vi phần mềm

**Chủ quán chốt 2026-09-01, xác nhận lại 2026-09-02.** Ba mảng vào phạm vi:

| Mảng | Gồm những gì (theo lời chủ quán) |
|---|---|
| **Nguyên liệu** | thứ quán mua vào, nhập, dùng, hao hụt, còn lại |
| **Con người** | ai làm, ai trực trạm nào, công, lương |
| **Tài chính** | tiền vào tiền ra — chi phí gồm tiền nguyên liệu (chủ repo 2026-10-24, T-248), lãi lỗ, quỹ |

Trước ngày đó, phần mềm được mô tả là **không** làm ba mảng này. Lời chốt lật ngược đúng câu ấy.

### 8.2 Mở ranh giới chưa phải là có luật

Tới **2026-09-03** mục này chỉ có ranh giới, chưa một quy tắc nghiệp vụ nào. Ngày **2026-09-04**
mảng **nguyên liệu** có mức sâu của nó (§8.4); ngày **2026-09-20** mảng **con người** có mức sâu của
nó (§8.7); **mảng tài chính thì vẫn đúng như đoạn dưới đây tả**, và đoạn ấy nay đọc cho một mình
mảng tài chính:

- **Mức sâu: nguyên liệu và con người ĐÃ chốt, tài chính thì chưa.** Mảng nguyên liệu làm ở mức
  *sổ ghi tay điện tử* — **§8.4**. Mảng con người làm tới **cả ba mức** — **§8.7**. Mảng tài chính
  làm tới đâu thì chưa có dòng nào trong tài liệu này trả lời, nên đừng suy ra hộ (§8.5 chốt **tiền
  đầu két**, đó là một dữ kiện, không phải mức sâu của cả mảng).
- **Dữ kiện admin được bổ sung theo từng lời đáp.** Danh mục nguyên liệu đã có tên và một phần
  đơn vị mua tại §8.4 (bổ sung 2026-09-25); không suy từ đó ra số người, đơn giá công hay khoản chi.
- **Bốn ranh giới ở §6.12 không bị lời chốt này chạm tới** — kênh bán thứ sáu, đơn tối
  thiểu và bậc phí ship, số tài khoản cứng trong sản phẩm, món ngoài bảng giá. Cả bốn vẫn là *đã
  quyết định không làm*.

### 8.3 Dữ kiện admin mới thì viết vào đâu

Vào **mục này**, đánh số tiếp §8.4, §8.5…, rồi thêm một dòng vào nhật ký §7.1 với ngày và cột
*Ghi ở* trỏ về mục con vừa viết. Không viết dữ kiện admin vào §1–§6, kể cả khi nó "gần giống" một
quy tắc bán hàng đã có: hết nguyên liệu và tạm dừng nhận đơn là hai việc khác nhau, một cái ở mục
này, một cái ở §6.

### 8.4 Mảng NGUYÊN LIỆU — mức **sổ ghi tay điện tử**, và một mục nhập tổng hàng ngày

**Chủ quán chốt 2026-09-01, xác nhận lại 2026-09-04.** Mảng nguyên liệu làm ở mức **sổ ghi tay
điện tử**: máy là chỗ **chép lại** con số người ghi, không phải chỗ **tự tính ra** con số.

| Máy làm | Máy KHÔNG làm |
|---|---|
| nhận con số người nhập bằng tay, giữ lại, cộng lại, hiện ra | tự trừ tồn mỗi lần bán một suất |
| ghi lại ai nhập và nhập ngày nào | quy một suất bán ra thành lượng nguyên liệu đã dùng |

**Hệ quả: phần mềm không cần biết một suất bánh ăn hết bao nhiêu gam gạo.** Định lượng từng thành
phần là kiến thức của người làm, không phải tham số của phần mềm. Cùng lối nghĩ với lời chốt
*"máy không gom, người gom"* (2026-08-31, §5.4): máy giữ con số, người quyết con số.

**Mục tổng lưu trữ hàng ngày — chủ quán chốt 2026-09-04.** Nguyên văn lời chủ quán:
*"có mục tổng lưu trữ hàng ngày tôi sẽ nhập số liệu"*. Ba điều nói thẳng, không suy:

1. có **một mục tổng** cho nguyên liệu — không phải ghi theo từng lần bán;
2. nhịp của nó là **hàng ngày**;
3. người nhập là **chủ quán**, và nhập **bằng tay**.

**Con số ghi trong mục tổng — chủ quán chốt 2026-09-06, trả lời `U-034`.** Nguyên văn: *"đồ mua
trong ngày và đồ dùng trong ngày để tôi biết còn thừa thiếu bao nhiêu."* Mục tổng ghi **HAI** con
số mỗi ngày cho mỗi thứ trong danh mục — không phải một, và không phải đường *còn lại cuối buổi*:

1. **đồ MUA VÀO trong ngày**, và
2. **đồ ĐÃ DÙNG trong ngày**,

để chủ quán tự cộng dồn và biết **còn thừa hay thiếu** bao nhiêu — mục đích chủ quán nói thẳng,
không phải suy ra.

- **"Đã dùng" ở đây là con số chủ quán TỰ ƯỚC LƯỢNG VÀ NHẬP TAY**, không phải con số máy suy ra từ
  công thức bán hàng. Câu này **không** lật ngược bảng *máy làm / máy KHÔNG làm* ở trên: máy vẫn
  chỉ chép lại con số người gõ vào, không tự quy đổi một suất bán thành lượng nguyên liệu đã dùng.
- **Nhóm "số điện, số nước" vẫn đứng ngoài cặp mua/dùng này** — nhóm đó là **chỉ số công tơ**
  (chốt 2026-09-04, `work/findings.md` bối cảnh T-055), không phải hàng có tồn, nên không nhận
  cặp số này.
- **Danh mục cụ thể (thứ nào, đơn vị gì) vẫn CHƯA chốt xong** — U-034 chỉ trả lời **loại con số**,
  không trả lời **ghi cái gì**; chủ quán đã bắt đầu liệt kê **tên** (ngay dưới đây, 2026-09-06),
  nên ranh giới đầu tiên của "Ba ranh giới của chính §8.4" đổi một phần — xem ngay dưới.

**Danh mục nguyên liệu — chủ quán bắt đầu liệt kê 2026-09-06, còn bổ sung dần.** Nguyên văn:
*"nhân thịt, nhân thịt mộc nhĩ, rau mùi tàu, quất, hành tây, mì chính, hạt nêm, đường trắng, đường
đen, gạo, bột bánh cuốn, hạt tiêu, nước mắm, dầu rửa bát"* — mười bốn thứ đầu tiên. Chủ quán nói
thẳng đây là **hạng mục quan trọng** và sẽ **bổ sung dần dần**, nên đừng đọc mười bốn thứ này như
một danh mục đã đủ.

**Bổ sung 2026-09-25 — chủ quán trả lời B11–B15 (T-089).** Đơn vị dưới đây là
**đơn vị mua**, chưa xác nhận đơn vị ghi lượng đã dùng hay quy đổi túi/vỉ/hộp ra cái.
Chủ quán làm rõ cùng ngày: “thịt mộc” là mộc nhĩ (gộp dòng trùng), “túi chú T” là
túi chữ T để đựng hộp canh. Không tự hợp nhất các tên khác với danh mục ngày 2026-09-06.

| Hàng mua vào | Đơn vị mua |
|---|---|
| Túi nóng | kg |
| Túi zip đựng rau | kg |
| Cốc đựng canh | túi (chủ quán nói “1 túi”) |
| Hộp đựng bánh cuốn | túi |
| Đũa dùng một lần | túi |
| Thìa dùng một lần | túi |
| Giấy ăn | túi |
| Rau mùi tàu | túi |
| Giò | cái |
| Trứng | vỉ |
| Gạo | kg |
| Ớt | kg |
| Măng | kg |
| Găng tay | hộp |
| Túi bóng | kg |
| Mộc nhĩ | kg |
| Xương | kg |
| Túi chữ T đựng hộp canh | kg |

**Cách mua:** chủ quán nói “gần hết thì mua”, “chủ quan mua”, “mua ở nhiều nơi”.
Chưa có lịch mua cố định được nêu; không suy người đi mua cũng là người duy nhất được nhập liệu.
“Mua ở nhiều nơi” chưa xác nhận **cùng một mặt hàng** có nhiều nhà cung cấp hay không,
chủ quán bổ sung cùng ngày: “mua từ chợ các mối”. Vế một mặt hàng/nhiều nguồn vẫn chưa rõ.
Phần cần hỏi tiếp nằm tại `work/backlog_done/admin-questions.md` B11, B12, B15.
Danh mục cũ vẫn giữ: những mặt hàng chưa có đơn vị trong lời đáp này chưa được tự gán đơn vị.

**Kiểm lại cuối buổi và ghi sự cố — chủ quán trả lời B18–B20/B22 ngày
2026-09-25 (T-090):**

- **B18:** cuối buổi có kiểm đếm lượng còn lại; những thứ chủ quán nêu là **nhân,
  rau, quất**. Lời đáp chưa nói đây là toàn bộ danh mục, chưa chốt đơn vị kiểm đếm
  hoặc cách nhập lượng còn lại vào phần mềm.
- **B19 — chủ quán sửa lại 2026-09-25 (T-095):** dùng tên **“đồ chưa dùng hết”**.
  Đồ chưa dùng hết hôm nay **mai dùng lại được**. Lời này thay cách gọi và cách diễn
  đạt trước ở T-090. Chưa nêu phân loại từng thứ để được/không để được; không suy
  quy tắc xử lý đồ hỏng từ lời này.
- **B20 — chủ quán sửa lại 2026-09-25 (T-095):** **không có ai ghi lại** việc
  hỏng / đổ / cháy giữa buổi. Lời mới thay xác nhận trước đó ở T-090 về người đứng
  POS ghi sự cố; không còn dùng xác nhận cũ làm dữ kiện hiện hành. Đây là thực tế
  quán trả lời, chưa tự suy thành yêu cầu có hay không có chức năng ghi trên phần mềm.
- **B22:** **không** muốn biết giá vốn một suất bánh cuốn; không mở lại Đ-3.

**Thanh toán và chứng từ — chủ quán trả lời B16/B17 ngày 2026-09-25 (T-089):**
“Mua hàng trả ngay và nợ”; chứng từ/trao đổi tiền hàng “qua tin nhắn”. Như vậy có cả
mua trả ngay và mua ghi nợ; chưa chốt kỳ trả nợ, cách trả từng phần hoặc ai ghi nhận thanh toán.
Lời đáp không xác nhận có hay không hóa đơn giấy, cũng không yêu cầu hệ thống tự đọc tin nhắn.
Kỳ trả nợ còn hỏi tại `work/backlog_done/admin-questions.md` B16.

- **Danh mục đã có một phần đơn vị mua** (2026-09-25, bảng trên); B12 còn hỏi đơn vị của
  những tên cũ chưa được bổ sung. Phần **ngưỡng nhắc sắp hết** không có — chủ quán tự kết luận
  (chốt 2026-09-15, khối bên dưới).
- **Danh sách CHƯA đầy đủ — đừng coi mười bốn thứ này là toàn bộ nguyên liệu quán dùng.** Chủ quán
  nói sẽ thêm dần; mỗi lần thêm, nối tiếp vào đây kèm ngày, đừng viết đè lên danh sách cũ.
- **Từ 2026-09-08, danh mục này có một người ĐỌC nó ngoài mục §8.4:** mục tổng quan §8.6 — vế
  *"còn thiếu gì không"* của chủ quán chỉ thẳng vào danh mục này. ⇒ Danh mục dài ra thì vế ấy dài
  ra theo, không có danh sách thứ hai ở §8.6 (**F-001**). Chỗ hở *đơn vị tính · ngưỡng nhắc sắp
  hết* từng mang mã `docs/product/99-unknowns.md` **U-045** vì nó chặn §8.6 bày được chữ *thiếu*;
  câu ấy đóng 2026-09-15 — ngay dưới.

**Sửa đổi 2026-11-22 (T-363, chủ repo):** máy nay **hiện thêm** *ước tính còn dùng N ngày* cho từng thứ, chỉ để xem — chủ quán vẫn tự kết luận thiếu hay đủ, máy không nhắc và không chặn bán vì con số ấy. Lời đầy đủ: §8.10, *Lượt 2026-11-22*.

**Không có ngưỡng: CHỦ QUÁN tự đọc hai con số rồi tự kết luận thiếu hay đủ — chủ quán chốt
2026-09-15, trả lời `U-045`.** Nguyên văn: *"chủ quán tự đọc rôi đưa ra kết luận"* — trả lời câu
*"một ngưỡng người tự nhập cho từng thứ, hay chủ quán tự đọc hai con số rồi tự kết luận?"*. Hai
con số là cặp **mua vào · đã dùng** ở trên (`U-034`, 2026-09-06).

| Máy làm | Máy KHÔNG làm |
|---|---|
| giữ và hiện hai con số người nhập cho từng thứ trong danh mục | giữ một **ngưỡng nhắc sắp hết** cho bất kỳ thứ nào |
| | tự kết luận một thứ đang **thiếu** hay **sắp hết**, tự nhắc, tự báo |

- **Bảng này thêm vào bảng *máy làm / máy KHÔNG làm* đầu §8.4, không thay nó**: §8.4 đứng nguyên
  ở mức **sổ ghi tay điện tử**. Lời chốt đi đúng đường **không** lật ngược §8.4 — nên cửa duy nhất
  mở lại được mức ấy (câu **B22**, giá vốn một suất) vẫn chưa ai mở.
- **Danh mục nguyên liệu KHÔNG mọc cột *ngưỡng*.** Chỗ hở còn lại của danh mục chỉ là **đơn vị
  tính** (câu **B12**) — nó từng nằm chung trong `U-045`, nhưng lời chốt này **không** đóng nó.
- **Chủ quán đọc hai con số ấy Ở ĐÂU, và đọc con số nào — chủ quán chốt 2026-09-16, trả lời
  `U-051`.** Nguyên văn: *"thời gian nhâp sản phẩm và tổng đã sử dụng lấy thiếu bằng tổng đã nhập
  trừ đi sử dụng"*. ⇒ **mục tổng quan §8.6 bày ba thứ** cho vế nguyên liệu:
  1. **thời gian nhập** của từng thứ — dữ kiện mới, chưa mục nào trước đây nói tới. **Chủ quán chốt
     2026-09-30 (đóng `U-068`):** nguyên văn *"lúc hàng mùa về"* — tức **lúc hàng mua về**, không
     phải lúc con số được gõ vào máy. Lời không nói *lúc* ấy là một ngày hay có cả giờ; không tự đặt;
  2. **tổng đã dùng**;
  3. **số thiếu**, và số ấy **máy tự trừ**: *thiếu = tổng đã nhập − tổng đã dùng*.
  - **Không lật §8.4, và không lật `U-045`.** Bảng *máy làm* đầu mục vốn đã cho máy *"nhận con số
    người nhập, giữ lại, **cộng lại**, hiện ra"* — một phép trừ trên hai con số **người đã gõ vào**
    vẫn nằm trong đúng mức sổ ghi tay điện tử, không phải máy tự quy suất bán ra lượng nguyên liệu.
    Máy vẫn **không** có ngưỡng, **không** tự kết luận *sắp hết*, **không** nhắc.
  - *Cách đọc của phiên viết, không phải lời chủ quán* (`work/findings.md` **F-004**): chữ *thiếu*
    trong lời chốt này là **tên của hiệu số**, không phải một phán quyết — đúng thứ `U-045` vừa dời
    ra khỏi máy ngày 2026-09-15.
  - **U-054 — lời bổ sung của chủ quán, ghi nhận 2026-09-27 (T-098):**
    “từ ngày mua sản phẩm”. **Tổng đã nhập và tổng đã dùng cộng dồn từ ngày
    mua sản phẩm.** Lời này làm rõ câu “chủ quán nhập” ngày 2026-09-25.
    Không tự suy quản lý theo lô hoặc đặt lại tổng mỗi lần mua thêm.

**Ba ranh giới của chính §8.4:**

- **Chốt *cách ghi*, không chốt *ghi cái gì*.** Danh mục nguyên liệu **bắt đầu có tên** (xem ngay
  trên, 2026-09-06, còn bổ sung dần); một phần đơn vị mua đã có ngày 2026-09-25, bảng trên.
  Ngưỡng nhắc sắp hết thì **không có** — chủ quán tự kết luận (2026-09-15, ngay trên). **Sửa 2026-10-14:** xem
  đoạn *Cảnh báo sắp hết* ngay dưới.

**Sửa 2026-10-14 — MÁY TỰ CẢNH BÁO SẮP HẾT, báo POS kiểm tra** (chủ quán, lượt hai của T-182; nguyên văn *"cảnh báo
sắp hết là máy tự cảnh báo thông báo cho pos để kiểm tra"*). Lời này **lật một phần `U-045`**: máy được nhắc, và
người nhận nhắc là **POS**, việc của POS là **kiểm tra** — máy vẫn không tự kết luận thiếu, không tự tắt món, không tự
đặt hàng (§8.3). Mức sổ ghi tay điện tử đứng nguyên: máy không quy suất bán ra lượng nguyên liệu. Còn thiếu đúng một
vế, và thiếu vế ấy thì máy không biết lúc nào nhắc: **ngưỡng** của từng thứ, ai đặt, theo đơn vị nào (B12 chưa có) —
`docs/product/99-unknowns.md` **U-087**. **Lượt ba 2026-10-14 (T-183):** hàng mua về thì nhập **khối lượng theo đơn vị
riêng của từng thứ** (chủ quán chọn *"mỗi thứ một đơn vị riêng"* — kg, lít, chai, quả…; nhập và dùng cùng đơn vị ấy),
mỗi ngày có người **nhập lượng đã dùng**, và máy **tự trừ** ra phần còn lại — khớp phép trừ `U-051` ở trên. Lời này trả
vế đơn vị của câu **B12** (`work/backlog_done/admin-questions.md`); ngưỡng thì chưa. **Lượt bốn 2026-10-14 (T-185), đóng `U-087`:** nguyên văn *"Nhắc khi còn dưới một tỉ lệ của lần nhập gần nhất"* —
máy nhắc POS kiểm tra khi **phần còn lại** của một thứ xuống **dưới một tỉ lệ của khối lượng lần nhập gần nhất** của
chính thứ ấy. *Lời chọn* của chủ repo trong câu hỏi có sẵn phương án: **mỗi nguyên liệu một tỉ lệ, chủ quán đặt**; thứ
nào chưa đặt thì **mặc định 20%**. Tỉ lệ là một con số **người nhập**, nên mức sổ ghi tay điện tử đứng nguyên; máy vẫn
không kết luận thiếu, không tự tắt món. *Cách đọc của phiên:* *phần còn lại* là phép trừ `U-051` ở trên. Danh mục §8.4
vì thế có thêm cột tỉ lệ; câu *"Danh mục nguyên liệu
KHÔNG mọc cột ngưỡng"* ở trên là luật cũ. **Lượt sáu 2026-10-15 (T-192):** chủ repo nhắc lại trong hội thoại —
nguyên văn *"tuỳ từng loại mặt hàng chủ quán sẽ ghi mức độ nhắc nhở"*: mức nhắc đặt **theo từng thứ**, do **chủ quán
ghi**. Lời này xác nhận thẳng vế *mỗi nguyên liệu một tỉ lệ, chủ quán đặt* mà lượt bốn là *lời chọn*; lời không nhắc
mặc định 20%, nên mặc định ấy đứng nguyên như lượt bốn ghi.
**2026-10-19 (chủ repo, trong hội thoại, chọn trong câu hỏi có sẵn phương án; đóng `U-102`, T-204):** khi máy **chưa có mốc
nhập** để so — thứ ấy **chưa có lần nhập nào**, hoặc **lần nhập gần nhất ghi 0** — máy **luôn nhắc POS kiểm tra** (lời chọn
*"Luôn nhắc POS kiểm tra"*). Sổ có **ngày dùng trước ngày nhập đầu tiên** mà đã có lần nhập: máy **so tỉ lệ như thường** (lời
chọn *"Đã có lần nhập thì so tỉ lệ như thường"*, sau khi Claude chỉ ra ngày dùng sớm nằm mãi trong sổ nên *luôn nhắc* thành
nhắc vĩnh viễn). *Cách đọc của phiên:* *chưa có lần nhập* gồm cả một thứ vừa thêm vào danh mục, chưa có dòng sổ nào.
**Sửa 2026-12-01 (T-389, chủ repo):** máy được **gợi ý lượng mua** trên trang Tổng quan, chỉ để chủ quán quyết — lời
và giới hạn ở §8.6 *Lượt 2026-12-01*.
- **Không nói mảng này có vào bản chạy đầu tiên hay không.** Đó là câu của
  `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7, và câu ấy đã chốt riêng ngày 2026-09-02
  (U-030): **không** mảng quản trị nào phải chạy cùng bản bán hàng đầu tiên.
- **Mở lại được, và có đúng một cửa để mở.** Muốn biết **giá vốn một suất** thì phải chốt định
  lượng từng thành phần, tức lật ngược mức sổ tay ở trên. Chủ quán đã trả lời **“không”**
  ngày 2026-09-25 (`work/backlog_done/admin-questions.md` câu **B22**). Nếu sau này đổi thành *“có”*
  thì mục này phải viết lại, không phải viết thêm.

### 8.5 Mảng TÀI CHÍNH — tiền đầu két, và tiền nằm trong két tới cuối buổi

**Chủ quán chốt 2026-09-04** (trả lời `A3` và `A4`). Đây là hai dữ kiện mà phép đối soát ngưỡng
lệch **0đ** ở §6.10 đang thiếu, và là đúng chỗ trống mà tài liệu kiến trúc §14.3 đã gọi tên:
*"tiền đầu buổi và tiền nộp về chưa nằm trong phép tính đối soát"*.

**Đầu buổi, chủ quán bỏ tiền lẻ vào két cho POS lấy tiền thối.** Nguyên văn: *"chủ quán để tiền cho
pos khoảng 1 triệu tiêng 50k, 20k, 10k. 100k tiền 5k, 100k tiêng 2k và 1k. để số cố định nhưng có
thể sửa có những không như thế."*

| Phần | Con số | Loại con số (§0 luật 3 của `work/backlog_done/admin-questions.md`) |
|---|---|---|
| mệnh giá 50.000 · 20.000 · 10.000 | **khoảng 1.000.000** | **ước lượng** — chữ *"khoảng"* là của chủ quán, phiên sau được phép hỏi lại |
| mệnh giá 5.000 | **100.000** | nói thẳng |
| mệnh giá 2.000 và 1.000 | **100.000** | nói thẳng |

⚠️ **Tổng ≈ 1.200.000đ là PHÉP CỘNG CỦA PHIÊN, không phải con số chủ quán nói.** Chủ quán chưa bao
giờ đọc ra một con số tổng. Đừng viết *"đúng 1.200.000"* ở bất kỳ đâu (`work/findings.md` **F-003**).

**Máy giữ con số ấy như một số mặc định CỐ ĐỊNH, và người dùng SỬA được.** Nguyên văn: *"để số cố
định nhưng có thể sửa có những không như thế"* — tức có ngày số tiền bỏ vào không đúng như trên, và
máy phải nhận con số của ngày hôm ấy.

**Giữa buổi KHÔNG ai lấy tiền ra; tiền nằm trong két tới cuối buổi.** Nguyên văn: *"không có ai lấy
tiền tiền nằm trong két tới cuối buổi."* ⇒ **quán không có nghiệp vụ nộp bớt tiền giữa buổi**, nên
phép đối soát không phải cộng lại các lần rút giữa chừng. Đây là một câu trả lời **đóng**: nó làm
việc ít đi, không nhiều thêm.
⚠️ **Một đường tiền rời két giữa buổi có tồn tại, và nó KHÔNG phải một lần nộp bớt:** POS hoàn
bằng **tiền mặt** cho một khoản khách đã **chuyển khoản** (chủ quán chốt 2026-09-08, trả lời
`U-044` ⇒ §6.4). Lời chốt ở trên vẫn đúng nguyên văn — không ai *lấy* tiền ra — nhưng phép trừ của
`quality/invariants.md` **I-021** nay mang hạng tử cho đúng ca ấy (viết lại 2026-09-15, **ADR-046**).

**Hệ quả cho phép đối soát — đây là chỗ đắt nhất của cả mục:** tiền mặt đếm được trong két cuối
ngày **đã bao gồm** tiền đầu két. So thẳng nó với doanh thu tiền mặt thì lệch **đúng bằng** số tiền
đầu két, **mọi ngày**, và ngưỡng 0đ của §6.10 mất hết ý nghĩa — người dùng sẽ học cách bỏ qua chỗ
lệch ấy. Mệnh đề này là `quality/invariants.md` **I-021**.

**Con số nhập vào máy — chủ quán chốt 2026-09-06, trả lời `U-038`: CẢ HAI**, không phải chọn một.
Nguyên văn: *"tổng của từng mệnh giá và tổng của tất cả các mệnh giá cộng lại với nhau."* ⇒ Máy giữ
một **bảng** — mỗi dòng một mệnh giá, sửa được (như đã chốt ở trên) — **và** hiện **tổng cộng** của
bảng đó. Con số dùng cho phép trừ ở `quality/invariants.md` **I-021** là **tổng cộng**; bảng theo
từng mệnh giá là cách **đếm và kiểm** cuối ngày, không phải một phép tính thứ hai — đổi tiền thối
giữa buổi có thể làm lệch một dòng mệnh giá mà không làm lệch tổng, và đó không phải một lần đối
soát 0đ báo đỏ vì I-021 chỉ so **tổng**.

### 8.6 Mục TỔNG QUAN của chủ quán khi không đứng quầy

**Chủ quán chốt 2026-09-04** (trả lời `A10`). Nguyên văn: *"nhìn thấy bảng tổng quan của quán có
đang làm cho bao nhiêu người ăn, đưa ra dc bao nhiêu còn thiếu bao nhiêu bán dc như nào rồi số tiền
dự tính đã bán dc. có bao nhiêu người đang làm còn thiếu gì không"*.

**Bảy** thứ chủ quán gọi tên, viết ở tầng nghiệp vụ — **không** phải một màn, **không** phải một
route (`docs/decisions.md` ADR-035). *Con số **bảy** là phép đếm của bảng ngay dưới, không phải lời
chủ quán — đếm lại, đừng tin câu này (`work/findings.md` **F-003**). Tới 2026-09-07 mục này đếm
**sáu**: thứ thứ bảy nằm trong nguyên văn từ đầu nhưng chưa ai hiểu nó là gì, và chỉ có nghĩa từ
2026-09-08.*

| # | Chủ quán muốn thấy | Ghi chú |
|---|---|---|
| 1 | đang làm cho **bao nhiêu người ăn** | số khách đang được phục vụ — **đếm bằng số BÀN đang phục vụ** (chốt 2026-10-16, đóng U-097, khối ngay dưới) |
| 2 | **đưa ra được bao nhiêu** | phần đã ra bàn — **có** tính mang đi và giao hàng, bày **tách** giao hàng online · offline (chốt 2026-10-16, đóng U-100) |
| 3 | **còn thiếu bao nhiêu** | phần chưa ra bàn — cùng cặp với số 2 |
| 4 | **bán được như nào rồi** | tiến độ bán trong buổi — **số bánh đã ra so với số bánh tối thiểu chủ quán nhập cho ngày** (chốt 2026-10-16, đóng U-098) |
| 5 | **số tiền dự tính đã bán được** | ⚠️ chữ *dự tính* là của chủ quán: đây là con số **tạm tính trong buổi**, **không** phải doanh thu đã đối soát (§6.10) và không bao giờ được bày ra như thể đã đối soát. **Cộng giá các phần đã ra bàn** (chốt 2026-10-16, đóng U-099) |
| 6 | có **bao nhiêu người đang làm** | **Số người thực tế đang làm ở quán** — chủ quán xác nhận 2026-09-27 (U-060, T-102). **POS khai và cập nhật con số này** — chủ quán chốt 2026-09-28 (đóng U-060, T-118); không tự lấy số vai hoặc số trạm làm con số này. |
| 7 | **còn thiếu gì không** | **cả BA đường, không phải một** (chốt 2026-09-08, ba lượt): thiếu **NGUYÊN LIỆU** · thiếu **NGƯỜI** · thiếu **MÓN trên menu** — xem ngay dưới. Mỗi đường trỏ vào một tập **đã có chủ ở chỗ khác**, không đường nào có danh sách riêng ở đây (**F-001**): nguyên liệu → **Danh mục nguyên liệu** §8.4 · người → **bảng phân vai** §3 · món → **§4.9**. Chữ *thiếu* từ đâu ra: **nguyên liệu — máy KHÔNG kết luận, chủ quán tự đọc hai con số mua vào · đã dùng rồi tự kết luận** (chốt 2026-09-15, đóng `U-045`, §8.4), và **mục tổng quan bày ba thứ**: *thời gian nhập* · *tổng đã dùng* · *số thiếu = tổng đã nhập − tổng đã dùng* (chốt 2026-09-16, đóng `U-051`, §8.4); Mốc cộng dồn là ngày mua sản phẩm (U-054, lời bổ sung ghi nhận 2026-09-27, §8.4). ⛔ **Người** thì lời đầu tiên có ngày **2026-09-20** và đã về owner — **§8.8**, mốc đổi người **ở quầy** — nó phủ **một** trong năm trạm; nguồn cho cả quán có ngày **2026-09-28**: **POS khai số người thực tế** (hàng 6, đóng **`U-060`**) — *U-049 đóng 2026-09-08 (người đi giao là một trong bốn vai, POS chỉ định) và U-050 đóng 2026-09-15 (POS gánh trạm bị bỏ trống, khoảng trống do đi giao **không** là thiếu người) — cả hai ở §3* |

**Hàng 6 — chủ quán xác nhận 2026-09-27 (T-102, U-060):** “lấy số người
thực tế đang làm ở quán.” Đây là số người đang làm thực tế tại quán; lời chốt
không xác định người nhập hoặc cách hệ thống nhận/cập nhật con số. Không tự
lấy bốn vai, năm trạm hay số người theo chấm công thay cho số thực tế.

**Hàng 6 — ai đưa con số vào, chủ quán chốt 2026-09-28 (T-118, đóng U-060):**
nguyên văn *"pos"* ⇒ **POS (người đứng quầy) khai và cập nhật** số người thực
tế đang làm ở quán. Lời không nói cập nhật bao lâu một lần hay lúc nào; không
tự đặt nhịp, và máy không tự tính con số này từ nguồn nào khác.

**Năm vế còn hở của bảng — chủ quán trả lời 2026-10-16 (T-198), đóng U-097…U-101.** Chủ repo chuyển lời
trong hội thoại, rồi chọn trong câu hỏi có sẵn phương án cho bốn chỗ lời có hai cách đọc (*lời chọn* dưới đây là
lựa chọn ấy, cùng ngày, cùng người).

- **Hàng 1 (U-097).** Nguyên văn *"pos sẽ nhập bàn đang phục vụ. và số lượng bánh đã đem ra cho các bàn"*. *Lời
  chọn:* con số là **số BÀN đang phục vụ** — mỗi bàn POS mở là một; POS **không** nhập số khách của từng bàn. Vế
  *số bánh đã đem ra* là hàng 2.
- **Hàng 4 (U-098).** Nguyên văn *"mỗi ngày tôi sẽ nhập số lượng tối thiểu"*. *Lời chọn:* đơn vị là **số bánh
  (cái)** ⇒ tiến độ là số bánh đã đem ra so với **số bánh tối thiểu chủ quán nhập cho ngày bán ấy**.
- **Hàng 5 (U-099).** Nguyên văn *"số lượng bánh đem ra"*. *Lời chọn:* tiền tạm tính **cộng giá các phần đã ra
  bàn**; phần chưa ra không tính. Nó vẫn là tạm tính, cảnh báo ở hàng 5 đứng nguyên.
- **Hàng 2 · 3 (U-100).** Nguyên văn *"có tính ghi riêng số lượng giao hàng online và số lượng ofline"* ⇒ đơn mang
  đi và giao hàng **có** vào hai con số này, và bày **tách hai phần**: giao hàng online · offline. **Offline là bán hàng tại quán** (chủ repo trả lời 2026-10-18, T-199,
  nguyên văn *"offline là bán hàng tại quán"*; đóng **S-10**).
- **Hàng 7, vế người và món (U-101).** Nguyên văn *"so với số lượng tôi thiểu 1 ngayf sô lượng này chủ quán sẽ
  nhập, thiếu món số lượng ít hơn số lượng khách đặt"*. *Lời chọn:* **số người tối thiểu là con số riêng** ⇒ mỗi
  ngày chủ quán nhập **hai** số — bánh tối thiểu (hàng 4) và người tối thiểu; **thiếu người** khi số người đang làm
  (hàng 6, POS khai) dưới người tối thiểu. **Thiếu món** khi một món có số đã đem ra **ít hơn** số khách đặt.

**Ba vế thi công — chủ repo trả lời 2026-10-18 (T-199), trong hội thoại.** (1) Tiền tạm tính của một phần thuộc combo:
nguyên văn *"không tính giá thành phần"* ⇒ phần thuộc combo **không** quy ra giá thành phần; combo mang giá combo của
nó. (2) *"Bánh"* của hàng 4: nguyên văn *"bánh trứng và bánh cuốn"* ⇒ đếm **bánh cuốn** và **bánh trứng** (quả trứng
chín · tái · vàng, §4.2); giò và canh không đếm. (3) *Offline*: nguyên văn *"offline là bán hàng tại quán"*.

*Cách đọc của phiên, chưa phải lời chủ quán* (**F-004**): *online* là mọi phần **không** bán tại quán — giao hàng, tới
lấy, đặt trước qua điện thoại — vì lời U-100 chia đúng hai phần. Cách máy cộng tạm tính theo lời (1) là thiết kế,
ở `docs/decisions.md` **ADR-118**.

*Cách đọc của phiên, chưa phải lời chủ quán* (`work/findings.md` **F-004**): ngày chủ quán chưa nhập số tối thiểu thì
hàng 4 và vế thiếu người bày *chưa có*, không lấy số ngày trước; số tối thiểu là một số cho cả ngày, không chia theo
trạm hay theo giờ — lời không nói chia.

**Vế thứ bảy — *"còn thiếu gì không"* — chủ quán chốt 2026-09-08: thiếu NGUYÊN LIỆU.** Nguyên văn
lượt ấy: *"về nguyên liệu hãy tham khảo «Danh mục nguyên liệu» tại `master_plan/shop-facts.md`"* ⇒
trong ba đường ra mà `U-041` hỏi (nguyên liệu · người · món trên menu), chủ quán chọn đường
**nguyên liệu**, và chỉ thẳng tập nguyên liệu là **Danh mục nguyên liệu** ở §8.4 — mười bốn tên mở
2026-09-06, **còn bổ sung dần**, nên vế này lớn lên theo danh mục ấy chứ không có danh sách riêng
của mình (`work/findings.md` **F-001**: đừng chép danh mục xuống đây).

**Cùng ngày 2026-09-08, lượt sau, chủ quán chạm nốt hai đường còn lại.** Nguyên văn: *"đối với
nguyên liệu và con người đã có. đối với menu: tôi muốn có …"* rồi đọc ra cả danh sách món (nay ở
**§4.9**). Nên vế thứ bảy **không** chỉ là nguyên liệu:

- **Đường *món trên menu* nay có tập của nó — §4.9.** Trước lượt ấy không lời nào nói menu gồm
  những gì; nay có, nên chữ *thiếu món* đã có chỗ để trỏ vào. Như với nguyên liệu, vế này **lớn
  lên theo §4.9**, không có danh sách thứ hai ở đây (`work/findings.md` **F-001**), và ba dòng cuối
  của §4.9 còn đang chờ **U-046** · **U-047**.
- **Đường *người* nay cũng có tập của nó — bảng phân vai §3** (chủ repo chỉ chỗ 2026-09-08, lượt
  thứ ba). Chủ quán đã nói *"đã có"* ở lượt trước; chỗ còn thiếu là **đường ấy đọc vào đâu**, và
  câu trả lời là **§3**: **năm trạm việc**, gộp thành **bốn vai người** (chủ quán chốt 2026-08-30),
  cộng **chủ quán** là vai riêng đứng ngoài năm trạm. Như hai đường kia, vế này **lớn lên theo §3**
  chứ không có bảng vai thứ hai ở đây (**F-001**).
  - **Chỗ §3 đáng nhớ nhất cho vế *thiếu người*:** ba trạm `quay` · `trang_banh` · `gap_banh` là
    **trạm riêng**, còn `canh` + `don_ban` **chung một đôi tay** — nên khi bếp đông, hai loại việc
    ấy tranh nhau người còn ba trạm kia thì không. Chữ *thiếu người* vì thế **không** đồng đều giữa
    năm trạm; đó là dữ kiện của §3, không phải một luật mới của mục này.
  - **Số 6 và số 7 là HAI con số khác nhau, đừng gộp** (phép đọc của phiên viết, không phải lời chủ
    quán — **F-004**): số 6 là *bao nhiêu người **đang** làm* (đếm người có mặt), số 7 là *đang
    **thiếu** người hay không* (so cái có mặt với cái cần). Gộp hai cái thì mục tổng quan mất đúng
    câu chủ quán hỏi.
  - ✅ **Con số người thật của quán ĐÃ đóng, 2026-09-08** (chủ quán, trả lời `U-049`): người **đi
    giao** là **một trong bốn vai** của §3 rời quán đi giao, **không** phải người thứ năm, và **POS
    chỉ định** ai đi từng lần. ⇒ Số **6** (*bao nhiêu người đang làm*) đếm trên **bốn vai** của §3
    cộng chủ quán, không có dòng thứ năm nào cho việc đi giao. Lời chốt ở **§3**.
  - ✅ **Khoảng trống do đi giao KHÔNG là thiếu người, 2026-09-15** (chủ quán, trả lời `U-050`):
    *"pos gánh, không thiếu người vì đi ship luc quán vắng."* ⇒ một chuyến giao rút một đôi tay
    ra khỏi năm trạm nhưng **không** làm số **7** bật lên; người đứng quầy gánh trạm bị bỏ trống.
    Lời chốt ở **§3**.
  - ✅ **Máy biết số người đang làm từ đâu — đủ nguồn ngày 2026-09-28** (đóng **`U-060`**): POS
    khai và cập nhật số người thực tế (hàng 6). Trước đó chỗ hở đã **hẹp lại**
    ngày **2026-09-20**: câu **C36** có lời và lời ấy đã về owner (**§8.8**, qua ADM-21), nên trạm
    `quay` nay có nguồn. Bốn trạm còn lại không ghi mốc đổi giờ (chủ quán chốt 2026-09-25), và chỗ hở còn lại từng mang mã **`U-060`**
    (`docs/product/99-unknowns.md`). U-060 đã có lời một phần ngày 2026-09-27: một người đi giao lúc vắng không làm thiếu người; hàng **6** lấy số người thực tế đang làm ở quán (T-102), do **POS** khai và cập nhật (chủ quán chốt 2026-09-28, đóng U-060). (`U-052` —
    ai gánh `quay` khi chính người đứng quầy đi giao — **đã đóng 2026-09-16**: người đứng quầy
    **không** đi giao, nên ca ấy không tồn tại; nó vốn cũng không chặn số 7, vì lời `U-050` đã loại
    khoảng trống do đi giao khỏi chữ *thiếu người*, bất kể ai đi.)
- ⚠️ **Chỗ suy ra:** rằng mục tổng quan **bày cả ba** đường cùng một chỗ là cách phiên viết đọc câu
  *"nguyên liệu và con người đã có, đối với menu…"*; chủ quán **không** nói thẳng *"mục tổng quan
  hiện cả ba"* (`work/findings.md` **F-004**). Ghi ở §7.2 thành **S-8** — đừng đọc nó như một lời
  chốt.
- **Không đường nào bị loại bằng lời** (**F-004**): không câu nào nói *"không bao giờ hiện thiếu
  người"*. Đừng viết một lời loại trừ mà chủ quán chưa nói.
- ✅ **Máy biết một nguyên liệu đang thiếu bằng cách nào — ĐÃ đóng, 2026-09-15: máy KHÔNG biết,
  và không cần biết.** Chủ quán trả lời `U-045`: *"chủ quán tự đọc rôi đưa ra kết luận"* ⇒ không
  có ngưỡng, máy không bày chữ *thiếu*; người đọc cặp số **mua vào · đã dùng** rồi tự kết luận
  (§8.4, khối *không có ngưỡng*). ✅ **Vế nguyên liệu của hàng 7 BÀY GÌ — ĐÃ đóng, 2026-09-16**
  (`U-051`): *"thời gian nhâp sản phẩm và tổng đã sử dụng lấy thiếu bằng tổng đã nhập trừ đi sử
  dụng"* ⇒ **thời gian nhập** · **tổng đã dùng** · **số thiếu máy tự trừ**; máy cộng dồn hộ nhưng
  vẫn không kết luận (§8.4). **Mốc cộng dồn đã chốt là ngày mua sản phẩm**
  (U-054, lời bổ sung ghi nhận 2026-09-27, §8.4). Lúc
  `U-045` còn mở (2026-09-08) có hai đường ra: **lật ngược §8.4** (máy tự trừ tồn) hoặc **một
  ngưỡng người tự nhập**; chủ quán không chọn đường nào trong hai — chọn đường thứ ba câu hỏi đưa
  ra, **người đọc và người kết luận**, nên §8.4 đứng nguyên.

**Mục này chốt TẬP CON SỐ, không chốt cách bày và không chốt nhịp cập nhật.** Bày thế nào là pha 4;
đẩy dữ liệu về máy chủ quán bằng đường nào là **P1-08** của pha 1. Cả hai đều không được viết ở đây.

**Bổ sung 2026-10-14 — trang TỔNG KẾT, khác mục tổng quan ở trên** (chủ quán, đóng `U-081`; nguyên văn *"cho tất
cả thông tin"* cho bốn thứ câu hỏi nêu): **KPI doanh thu · món bán chạy · hiệu suất nhân viên · cảnh báo sắp hết**.
Món bán chạy khớp `E48` ở §8.10. Lời **không** nói kỳ báo cáo, không nói hiệu suất nhân viên đo bằng gì, và *cảnh báo
sắp hết* va lời `U-045` (§8.4: máy không kết luận thiếu) — ba vế ấy là **U-087**; tới khi nó đóng, §8.4 đứng nguyên.

**Lượt hai 2026-10-14 (T-182).** Báo cáo **theo ngày** — ngày bán của `docs/product/1-system-design/02-thoi-gian-ngay-ban.md`
là cách đọc của phiên. **Hiệu suất nhân viên** — chủ quán bảo *"bạn đề xuất"*; Claude đề xuất, chủ repo duyệt: mỗi
người, theo ngày, máy **chỉ đếm số liệu đã có**, không chấm điểm, không xếp hạng — số ngày công (ô *có đi làm* §8.7),
số đơn ghi lúc người ấy đứng quầy (§8.8), số lần đi giao, số lần huỷ · hoàn tiền người ấy bấm. **Cảnh báo sắp hết** là
máy nhắc POS kiểm tra (§8.4 *Sửa 2026-10-14*), khi phần còn lại dưới tỉ lệ chủ quán đặt cho thứ ấy (đóng `U-087`).

**Lượt 2026-12-01 — trang Tổng quan tổng kết theo kỳ** (chủ repo, T-389, chọn trong câu hỏi có sẵn phương án do
Claude viết; lời của chủ repo, chưa có xác nhận lời đến từ chủ quán). Lời mở, nói về bản mẫu
`docs/product/4-fe/thiet_ke/chu_quan/tong_quan/tong-quan.html` (T-388): *"tôi muốn trang này hiên lên thông tin tổng hom
nay bán dc bao nhiều , nguyên vậy liêu đã dùng còn thiếu những gì cần mua thêm những gì bao nhiêu người làm hiệu quả
công việc đề xuất cải thiện tổng kết lại tất cả những gì xảy trong 1 ngày 1 tuần 1 tháng"*. Bốn lời chọn:

1. **Kỳ:** *Hôm nay · Tuần này · Tháng này* — tuần từ thứ Hai tới hôm nay, tháng từ mùng 1 tới hôm nay; so với kỳ
   trước **cùng độ dài**. Mở rộng vế *báo cáo theo ngày* của lượt T-182 ngay trên.
2. **Người làm:** đếm **ngày công** (ô *có đi làm* §8.7), không giờ công; chấm công giữ nguyên.
3. **Cần mua:** máy **gợi ý lượng mua** = mức dùng trung bình 7 ngày × số ngày muốn đủ − số còn, nhân giá mua gần
   nhất; ghi rõ *gợi ý, chủ quán quyết*; **số ngày muốn đủ do chủ quán đặt**. Lời này **nới** vế *máy không kết luận
   thiếu* của §8.4 (`U-045`) cho riêng lời gợi ý; máy vẫn không tự đặt hàng, không tự tắt món, không cất con số tính
   ra (`quality/invariants.md` I-025 *Sửa 2026-12-01*).
4. **Đề xuất cải thiện:** máy viết theo **luật cố định**, mỗi câu có điều kiện rõ và trỏ về con số làm căn cứ; **chủ
   quán duyệt danh sách luật**. Vế *hiệu suất nhân viên chỉ đếm, không chấm điểm, không xếp hạng* (T-182) đứng nguyên.

*Cách đọc của phiên, chưa phải lời* (**F-004**): ngày trong kỳ là **ngày bán** của
`docs/product/1-system-design/02-thoi-gian-ngay-ban.md`; *mức dùng trung bình 7 ngày* là cùng phép của `U-123`. Còn hở:
số ngày muốn đủ là một số cho cả quán hay từng thứ, mặc định bao nhiêu — **U-127**; danh sách luật đề xuất đầu tiên —
**U-128** (`docs/product/99-unknowns.md`). Lộ trình dựng: `work/backlog_done/backlog_TQ.md`.

**Bổ sung cùng ngày 2026-12-01 (chủ repo, TQ-01, chọn trong câu hỏi có sẵn phương án; đóng U-127, U-128).**
*Số ngày muốn đủ:* **"Mỗi thứ một số, mặc định 3"** — mỗi nguyên liệu một số, chủ quán sửa trên app; thứ chưa đặt dùng 3
ngày. *Luật đề xuất:* **"Duyệt R1–R6, ngưỡng cố định"** — sáu luật: R1 doanh thu kỳ giảm từ 10% so kỳ trước; R2 một kênh
giảm từ 20%; R3 một thứ còn dùng ít hơn số ngày muốn đủ của nó; R4 có ngày số người POS khai dưới số tối thiểu; R5 có ngày
chưa nhập số tối thiểu; R6 có ngày chưa đối soát. Ngưỡng không sửa trên app; không luật nào nêu tên người hay so người với
người. Cơ chế: `docs/decisions.md` ADR-149.

**Lượt 2026-12-23 — Tổng quan của một ngày bán** (chủ repo, T-530, trả lời trong hội thoại về bản thử
`docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v3.html`; chưa có xác nhận lời đến từ chủ quán). Lời mở:
*"tôi muốn tổng quan sẽ sẽ nhìn thấy những gì 1 ngày hoạt đông dc tốt và tổng kết của 1 ngày"*, kèm các mục muốn thấy: nguyên liệu (còn
gì, thiếu gì phải mua ngay), chuẩn bị cho hôm sau, thời tiết, con người, doanh thu (tổng và chi tiết), số bàn đang ăn và số
bánh còn thiếu, hiệu quả công việc, đề xuất, món cần làm, mấy giờ có khách và đông lúc nào; và bỏ khối *N việc cần để ý*.

1. **Phải mua ngay** là thứ **còn dùng dưới 1 ngày** (*"đồng ý"*, trả lời đúng câu hỏi này). Lời gợi ý *cần mua* theo số ngày
   muốn đủ ở lượt 2026-12-01 không đổi.
2. **Phần tuần và tháng:** *"không cần để cuối nên dài cũng dc"*, trả lời câu *thu còn một dòng mở ra ngăn có được không*. Từ 2026-12-25
   điểm 21 thay, rồi điểm 22.

*Cách đọc của phiên, chưa phải lời* (**F-004**): *còn dùng* bao nhiêu ngày là số còn chia mức dùng trung bình 7 ngày, cùng phép
của `U-123`; câu 2 đọc là không thu gọn, bày đủ ở cuối trang.

**Bổ sung cùng ngày 2026-12-23** (chủ repo, T-531, chọn trong câu hỏi có sẵn phương án; đóng U-152, U-153; chưa có xác nhận lời đến
từ chủ quán). Phương án được chọn đặt trong ngoặc kép.

3. **Câu đề xuất của một ngày** — *"Duyệt cả bảy"*, chỉ kêu khi có chuyện: (1) mai có người báo nghỉ; (2) số người khai dưới số tối
   thiểu; (3) có ngày cũ chưa đối soát; (4) trong 30 phút tới là giờ vắng và còn đơn giao đang chờ; (5) cả ngày bán ít hơn trung
   bình bốn ngày cùng thứ từ 20%; (6) từ 08:30 số đơn ít hơn mức ấy từ 30%; (7) bàn đợi lâu còn thiếu món.
4. **Bàn đợi bao lâu thì nhắc** — *"10 phút"*, thay số 15 mà bản thử tạm đặt. Chưa có số đo nào cho con số này.
5. **Món nên chuẩn bị cho ngày mai** — *"Đúng, bốn ngày cùng thứ"*: trung bình bốn ngày cùng thứ gần nhất; là gợi ý, chủ quán quyết.
6. **Bốn thứ trang cũ có mà bản v3 không có chỗ bày** (bảng số người từng ngày, món đã ra và còn thiếu của đơn giao hàng, nhãn *Nên
   kiểm tra*, câu nhắc ngày chưa nhập số tối thiểu) — *"Dời vào ngăn"*: trang chính giữ như v3; riêng câu nhắc nằm ở đề xuất trong kỳ.

Trong phiếu T-531 chủ repo viết thêm hai giới hạn: đề xuất theo ngày **không chấm điểm và không so người với người**, luật báo nghỉ
**chỉ nêu tên người đã báo nghỉ**. Sáu luật theo kỳ R1–R6 không đổi. *Cách đọc của phiên, chưa phải lời* (**F-004**): *ít hơn* ở luật 5 và 6
đều đếm **đơn**, như bản thử và lượt mô phỏng ở T-530; *đợi* ở luật 7 tính từ đơn còn thiếu món cũ nhất của bàn. Điều kiện từng luật:
`docs/decisions.md` ADR-175 điểm 6.

**Lượt ba cùng ngày 2026-12-23 — giờ làm, tiền công theo giờ, lời lãi trong ngày** (chủ repo, T-532, trong hội thoại về bản thử v3;
chưa có xác nhận lời đến từ chủ quán). Nguyên văn: *"update với nguyên liệu và con người lên đầu , con người tôi muốn biết thời gian qui
định cần đến thời gian thực đến thời gian quán set để về thời gian thực về tiênf lương bao nhiêu mỗi người sẽ có lương theo giừo khác
nhau tiền dùng để chi tiêu cho nguyên liêu tính lời lãi trong ngày phần trăm tiêu tiền cho mỗi thé như nào"*.

7. **Nguyên liệu và con người đứng đầu trang Tổng quan.**
8. **Mỗi người bốn mốc giờ:** giờ quán hẹn đến, giờ thực đến, giờ quán hẹn về, giờ thực về.
9. **Tiền công theo giờ, mỗi người một mức.** Lời này nói khác ba lời cũ: §8.12 điểm 5 (*máy không tự tính, chủ quán tự điền số*), §8.6
   lượt 2026-12-01 điểm 2 (*đếm ngày công, không giờ công*) và §8.7 `C32` (*đi muộn không bị trừ tiền*). Lời nào thay, lời nào đứng:
   điểm 11–13 dưới. Mức của từng người chưa ai nói; chủ quán đặt trên app.
10. **Tiền chi cho nguyên liệu, lời lãi trong ngày, và mỗi khoản chiếm mấy phần trăm.** Nhắc lại `E47`; công thức: điểm 14.

**Lượt bốn cùng ngày 2026-12-23 — cách tính** (chủ repo, T-533; đóng U-154, U-155; chưa có xác nhận lời đến từ chủ quán). Trả lời trong hội
thoại, nguyên văn: *"tính theo giờ có qui định về thời gian về nhưng đôi khi quán đông thì sẽ làm thêm."* · *"tính theo lượng đã dùng"* ·
*"có theo ngày và tổng theo tháng cần ghi lại để tôi xem."* Bốn vế còn hở chủ repo chọn trong câu hỏi có sẵn phương án; phương án được chọn
đặt trong ngoặc kép.

11. **Số giờ** — *"Từ giờ thực đến"*, tới giờ thực về. Đến muộn thì ít tiền hơn; vế này **thay** `C32` (*đi muộn không bị trừ tiền*, §8.7).
12. **Làm thêm** khi quán đông — *"Cùng mức mỗi giờ"*: phần ở lại quá giờ quán hẹn về tính bằng mức mỗi giờ thường của người ấy.
13. **Ai chốt số** — *"Máy gợi ý, chủ quán điền"*: máy hiện số gợi ý; sổ tiền công chỉ nhận số khi chủ quán ghi. §8.12 điểm 5 **đứng
    nguyên** ở vế chủ quán điền; vế *không cần đơn giá trên máy* đổi: máy giữ mức mỗi giờ của từng người để tính số gợi ý.
14. **Lời lãi trong ngày** trừ tiền nguyên liệu theo **lượng đã dùng**, không theo tiền mua. **Điện, nước, wifi** — *"Chia đều, tạm theo tháng
    trước"*: hoá đơn tháng chia đều cho số ngày trong tháng; chưa ghi hoá đơn tháng này thì tạm lấy tháng trước, ghi rồi thì mọi ngày của
    tháng tính lại theo số thật. Xem được phần của mỗi ngày và tổng cả tháng.

*Cách đọc của phiên, chưa phải lời* (**F-004**): người chưa về tạm tính tới giờ quán hẹn về; ngày nào chủ quán đã điền tiền công thì lời lãi
dùng số đã điền, chưa điền thì dùng số gợi ý; tiền của lượng dùng là lượng nhân giá mua gần nhất; chưa ghi lượng dùng hôm nay thì tạm lấy
mức dùng trung bình 7 ngày; người trả theo tháng cũng có mức mỗi giờ, nhịp trả chỉ nói **lúc nào trả**. Đếm *ngày công* ở phần tuần và
tháng (lượt 2026-12-01 điểm 2) không đổi.

**Lượt năm 2026-12-24 — ba khoản nữa trừ vào lãi ngày** (chủ repo, T-554, trả lời trong hội thoại; chưa có xác nhận lời đến từ chủ quán).
Câu hỏi: *"Khi tính lãi trong ngày, có trừ tiền thưởng, tiền marketing và đồ mua không theo dõi số lượng không?"* Trả lời, nguyên văn: *"có"*.

15. **Tiền thưởng, tiền marketing và đồ mua không theo dõi số lượng đều trừ vào lãi ngày**, thêm vào các khoản ở điểm 14. Marketing vẫn trả bằng
    **tiền riêng** của chủ quán, không rời két (`U-093`, §8.10): trừ vào lãi **không** có nghĩa là vào phép đếm két.

**Lượt sáu cùng ngày 2026-12-24 — bốn vế còn hở của phép tính** (chủ repo chọn trong câu hỏi có sẵn phương án do Claude viết, TQ3-17, đóng
U-156; chưa có xác nhận lời đến từ chủ quán). Phương án được chọn đặt trong ngoặc kép.

16. **Khoản chi lớn** (thưởng, marketing, đồ mua dùng nhiều ngày) — *"Chọn số ngày khi ghi"*: lúc ghi có ô chia mấy ngày; để trống thì trừ hết vào
    ngày chi, ghi 30 thì mỗi ngày trừ một phần ba mươi.
17. **Người trả công theo tháng** — *"Chia theo giờ làm"*: trong tuần lãi ngày dùng số máy gợi ý; điền số của tuần rồi thì số ấy chia lại cho các
    ngày theo giờ làm, nên tổng bảy ngày đúng bằng số đã điền.
18. **Xăng xe và mọi loại chi khác trong sổ Khoản chi** — *"Trừ tất cả"*: mỗi khoản trừ một lần; loại chủ quán thêm sau này cũng tự vào.
19. **Giờ quán hẹn về** — *"Gửi cùng giờ đến"*: tin mỗi ngày có cả giờ đến lẫn giờ về, người làm xác nhận một lần; đổi giờ về thì gửi tin mới và
    người ấy xác nhận lại.

Công thức đủ và các chỗ Claude tự chọn: `docs/decisions.md` **ADR-182**.

**Lượt bảy 2026-12-25 — trang Quản lý hôm nay gom lại** (chủ repo, T-571, trong hội thoại; chưa có xác nhận lời đến từ chủ quán).

20. **Trang phải đơn giản, gom tập trung, có Ẩn/Hiện như trang Vận hành** — *"đơn giản gom tập trung, dùng các function hide and show kiển như
    trong vận hành"*.
21. **Duyệt bản mẫu gom sáu khối** (`docs/product/4-fe/thiet_ke/styke/quan-ly-hom-nay-ui-ux-pro-max.html`) — *"duyệt bản này, làm backlog làm trang
    thật đi"*. Trong bản ấy phần tuần và tháng chỉ để số chính luôn hiện, chi tiết thì gập, khác điểm 2.

*Cách đọc của phiên, chưa phải lời* (**F-004**): bản mẫu ghi hai chỗ *cần chủ repo chọn* (gập phần tuần và tháng; mỗi lúc trong ngày mở sẵn khối khác
nhau); lời duyệt không nhắc riêng từng chỗ, nên đọc là nhận cả hai theo cách bản mẫu vẽ. Cách dựng: `docs/decisions.md` **ADR-184**.

**Lượt tám cùng ngày 2026-12-25 — tổng kết tuần, tháng, năm** (chủ repo, T-575, trong hội thoại; chưa có xác nhận lời đến từ chủ quán). Lời mở:
*"làm tổng kết theo tuần và tháng thống món nào ngon thời tiết tháng ngueyen liệu để tôi nhìn tông quan quán trong tuần tháng năm … làm sao để vận
hành tuán trơn tru bai học kinh nghiệm nên mở rong như nào khách hàng là ai nhu cầu như nào quán cần cai thiện gì"*. Claude đưa bản mẫu
`docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html` kèm bốn câu cần chọn; trả lời: *"Bốn câu cần bạn chọn làm theo đề xuất
của bạn"*. Bốn điều được nhận, theo đúng câu Claude viết lúc hỏi:

22. **Gom Ngày, Tuần, Tháng, Năm vào trang Tổng kết**; Quản lý hôm nay chỉ giữ một dòng tóm tắt. Thay điểm 2 và vế tuần, tháng của điểm 21.
23. **Một ngày trơn tru** là ngày: đủ người, không quá **3** bàn đợi trên **10 phút**, không huỷ, không hoàn, không làm sai món, không dừng nhận đơn,
    két đã đối soát.
24. **Năm điều kiện để tính tới quán thứ hai:** kín 15 bàn ít nhất **nửa** số ngày; lãi từ **20%** tiền bán ba tháng liền (*30% tới 2026-12-26, thay ở điểm 32*); cứ **10** ngày thì **8** ngày trơn
    tru; vắng một người vẫn ra món dưới **11 phút**; khách cũ quay lại nhiều hơn kỳ trước.
25. **Được đếm khách quay lại theo số điện thoại và tài khoản.** Trang chỉ hiện con số, không hiện tên hay số máy.

*Cách đọc của phiên, chưa phải lời* (**F-004**): lời nhận cả bốn câu một lượt, không nhắc riêng con số nào, nên các mốc ở điểm 23, 24 là số Claude đặt và
chủ repo nhận. Ba câu Claude hỏi trước đó về bản mẫu một ngày (`tong-ket-v2.html`) **chưa** được trả lời: hai câu về đếm két thành **U-159**, **U-160** (trả lời ở điểm 28, 29 dưới); câu khối
nào đứng đầu giữ như bản mẫu vẽ, vì chủ repo tự commit bản ấy. Cách dựng: `docs/decisions.md` **ADR-186**.

**Lượt chín 2026-12-26 — sáu góc nhìn, tiền nhà, công chủ quán, két** (chủ repo, T-578, trong hội thoại; chưa có xác nhận lời đến từ chủ quán). Lời mở:
*"hãy thêm thông tin với goc nhìn 1 nhà hàng từ vận hành, tài chính, con người, kế toán"*. Claude thêm phần ấy vào bản mẫu rồi hỏi; trả lời: tiền thuê nhà *"có"*, công của
chủ quán trừ vào lãi *"có"*, kèm số tiền mỗi tháng của từng khoản; *"các câu hỏi còn lại làm theo đề xuất của bạn"*.

26. **Tiền thuê nhà và công của chủ quán đều trừ vào lãi**, mỗi khoản một số tiền theo tháng. Số tiền chủ quán ghi vào sổ Khoản chi, không chép ở đây vì repo công khai.
27. **Sáu góc nhìn** (bán hàng, khách, vận hành, con người, tài chính, kế toán) vào trang Tổng kết. Một góc báo *Để ý* khi: tiền bán giảm từ **5%**; dưới **4** sao; dưới **60%** ngày
    trơn tru; có ngày thiếu người; còn ngày chưa đối soát hoặc két lệch. Mốc lãi của góc Tài chính: điểm 32.
28. **Ngày cũ quên đếm két** thì đóng ngày ấy với ghi chú *không đếm két*; không ghi bù số đếm. Đóng **U-159**.
29. **Người đứng quầy hoặc chủ quán đếm két**; chỉ chủ quán bấm *đối soát xong* như cũ. Đóng **U-160**.
30. **Ghi nợ mối và số chứng từ khi mua hàng** (nối tiếp `B16`, `B17`, §8.4).
31. **Máy nhắc việc định kỳ**: chủ quán đặt tên việc và khoảng cách, máy nhắc khi tới hẹn.
32. **Mốc lãi là 20% tiền bán**, tính sau khi trừ tiền thuê nhà và công của chủ quán: dưới mốc thì góc Tài chính báo *Để ý*; từ mốc trở lên ba tháng liền là đạt điều kiện lãi của điểm 24. Claude
    đề nghị vì mốc 30% đặt lúc lãi chưa trừ hai khoản ấy; chủ repo trả lời cùng ngày: *"hãy làm theo đề xuất của bạn"* (T-579, đóng **U-162**).

*Cách đọc của phiên, chưa phải lời* (**F-004**): lời nhận các đề xuất một lượt, không nhắc riêng con số nào, nên mốc ở điểm 27 là số Claude đặt. Câu U-160 lúc hỏi chưa kèm đề xuất;
điểm 29 là phương án Claude chọn, khớp quyền đang có của cửa đếm két. Đọc lời ấy là cũng duyệt cho dựng thật phần thêm của bản mẫu. Cách dựng: `docs/decisions.md` **ADR-187**.

### 8.7 Mảng CON NGƯỜI — làm tới **cả ba mức**: ai đang trực trạm · chấm công · tính lương

**Chủ quán chốt 2026-09-01, xác nhận lại 2026-09-20** (việc đi hỏi: `work/backlog_done/backlog_AD.md` ADM-53).
Câu hỏi lượt xác nhận: *quán biết ai đang trực ở trạm nào · quán chấm công · quán tính lương trên
máy — vẫn đúng cả ba chứ?*; chủ quán chọn **"Đúng, cả ba mức"**.

| Mức | Máy làm gì |
|---|---|
| 1 | **ai đang trực trạm nào** — tại một lúc bất kỳ, quán biết được người nào đang đứng ở trạm nào trong năm trạm §3 |
| 2 | **chấm công** — quán ghi được công của từng người trên máy |
| 3 | **tính lương** — quán tính lương **trên máy**, không tính ngoài bằng sổ hay bảng tính riêng |

**Bổ sung 2026-09-25 — chủ quán trả lời C24–C35 (T-091).**

| Câu | Dữ kiện chủ quán cung cấp |
|---|---|
| C24 | Người nhà làm không lương vẫn nằm trong bảng lương. |
| C25 | Người tráng bánh làm một trạm. Người đứng POS và người gấp bánh có thể đổi cho nhau trong buổi; những người còn lại giữ nguyên. |
| C26 | Trả lương “theo buổi và theo tuần”. Chưa cung cấp số tiền một đơn vị. |
| C27 | Nguyên văn: “hiện tại chưa có tăng có tối.” Chưa rõ cụm này nói chưa có tăng ca hay chưa có ca tối; chưa chốt cách tính làm thêm. |
| C28 | Có thưởng lễ Tết. Chưa trả lời vế thưởng ngày đông khách. |
| C29 | Có tạm ứng; chủ quán duyệt. |
| C30 | Nguyên văn: “nghỉ có báo trước, nghi đột xuất không trừ tiêng.” Xác nhận nghỉ đột xuất không trừ tiền; chưa rõ vế khấu trừ khi nghỉ có báo trước. *Thay 2026-11-03 bởi lời chủ repo, §8.11 điểm 7: cả hai loại nghỉ đều không trả lương ngày ấy.* |
| C31 | Nhân viên tự bấm chấm công trên máy. *Vế người đánh dấu **đã được thay** 2026-09-30 bởi lời đóng `U-069`: chủ quán tick hết, nhân viên không bấm — đọc mục bổ sung dưới.* |
| C32 | Đi muộn không bị trừ tiền. Chưa nêu ngưỡng phút để ghi nhận đi muộn. *Vế không trừ tiền **đã được thay** 2026-12-23, §8.6 điểm 11: công tính từ giờ thực đến.* |
| C33 | Trả lương theo ngày, theo tuần. Chưa nêu mốc trả cụ thể. |
| C34 | Chỉ chủ quán được xem bảng lương. |
| C35 | Nhân viên được xem công của chính mình. |

**Phần chưa chốt:** C23 vẫn chưa có tổng đầu người. Không tự đồng nhất “theo buổi /
theo tuần” ở C26 với “theo ngày / theo tuần” ở C33 thành công thức tính lương;
cần làm rõ đơn vị tính và kỳ chi trả cùng đơn giá. *(2026-12-10, §8.12 điểm 5: nhịp trả là theo ngày hoặc theo
tháng, thay "theo tuần"; máy không tính lương, chỉ giữ số chủ quán điền — câu đơn giá không còn cần. 2026-12-23, §8.6 điểm 9, 11–13: lương theo giờ, mỗi người một mức; máy gợi ý, chủ quán điền.)* Các vế còn thiếu được giữ tại
`work/backlog_done/admin-questions.md` §3, chưa dùng để chốt hành vi phần mềm.
C25 nói phân công thường lệ; không tự thay luật POS gánh trạm khi người khác đi
giao (§6.7), cũng không quyết định máy ghi mốc đổi người ngoài quầy; lời U-055 ngày 2026-09-25 chốt không ghi.
C31 nói chấm công; U-056 ngày 2026-09-25 chốt POS khai mốc đổi người đứng quầy.

**Bổ sung 2026-09-30 — chủ quán trả lời U-065 và U-067 (T-124).**

- **Một lần chấm công là một ô *có đi làm*.** Nguyên văn: *"chủ quán tự tick vào ô có đi làm"*.
  Không có mốc lúc tới, lúc về hay bấm theo buổi nào được nêu. **Lời này va với `C31` ở vế người
  bấm** — `C31` nói *nhân viên tự bấm*, lời này nói *chủ quán tự tick* — và không nói nó thay lời
  trước. Chỗ va ấy, cùng vế một ô là một ngày hay một buổi, là `docs/product/99-unknowns.md`
  **U-069** — đã đóng cùng ngày; lời đóng ở mục bổ sung ngay dưới.
- **Tiền tạm ứng (`C29`) và tiền thưởng (`C28`) lấy từ két bán hàng.** Nguyên văn: *"từ két bán
  hàng"*. Tiền ấy rời két nên chạm đối soát cuối ngày (§6.10). Lời không nói ai lấy tiền khỏi két
  hay lấy lúc nào. *Bổ sung 2026-10-01 (chủ repo trả lời trong phiên T-125):* tiền rời két **trong
  ngày, trước lúc đếm két cuối ngày** — xem dòng `E46` ở §8.10; ai lấy vẫn chưa nói.

**Bổ sung 2026-09-30 — chủ quán trả lời U-069 (P2A-03).** Chủ repo chuyển lời trong hội thoại, bằng
cách chọn trong hai câu hỏi có sẵn phương án, và xác nhận đó là lời chủ quán.

- **Chủ quán tick hết; nhân viên không bấm gì.** Lời chọn: *"Chủ quán tick hết"* — chủ quán tự
  tick ô *có đi làm* cho **từng người**. Lời này **thay** `C31` (*nhân viên tự bấm*) ở vế người
  đánh dấu công.
- **Mỗi người mỗi ngày một ô.** Lời chọn: *"Một ô cho cả ngày"* — không tách sáng, chiều hay buổi.
- **Tick nhầm thì HUỶ, và lần huỷ có ghi chú để kiểm lại** — chủ quán chốt 2026-09-30 (đóng
  `U-070`). Nguyên văn: *"làm thêm nut huỷ, và có phần note lại để sau đó có thể kiểm"*. ⇒ ô tick
  nhầm được huỷ bằng một nút huỷ; ô đã huỷ **không biến mất**, nó ở lại cùng phần ghi chú.
  **Ghi chú huỷ là BẮT BUỘC, và chỉ CHỦ QUÁN bấm huỷ** (chủ quán chốt 2026-10-09, đóng `U-071`).
  Nguyên văn: *"ghi chú có bắt buộc chỉ chủ quán dc làm"*.
- **Tick bù ngày đã qua: được** (chủ repo chọn 2026-12-07 khi nghiệm thu `NV-13`, phương án *"Cho tick bù mọi
  ngày đã qua"*; ghi vào đây 2026-12-25, `T-564`): chủ quán tick *có đi làm* cho bất kỳ ngày nào đã qua, không chỉ
  hôm nay. Tick cho ngày **chưa tới** vẫn chưa có lời (ADR-150 *Sửa đổi 2026-12-04*).
- **Lời không nói:** một ô ngày đổi ra lương thế nào khi `C26` nói *theo
  buổi và theo tuần*. Không tự suy vế nào. `C32` (đi muộn không trừ tiền) và `C35` (nhân viên xem
  công của chính mình) đứng nguyên.

**Người mà ba mức này đếm là người của §3, không phải một danh sách thứ hai.** Bốn vai cộng chủ
quán (§3, chốt 2026-08-30 và 2026-09-08) là tập người duy nhất; mục này **không** giữ bảng người
riêng (`work/findings.md` **F-001**). Mức 1 cũng chính là chỗ mục tổng quan §8.6 hàng 6 đang hở —
*bao nhiêu người đang làm* đứng trên nó.

**Mức 1 nay có luật — nhưng chỉ cho TRẠM QUẦY.** *Người đứng quầy đổi giữa buổi thì máy có ghi lại
mốc đổi không* là câu **`C36`**; nó có lời ngày **2026-09-20**, và lời ấy đã về owner trong cùng
ngày qua `work/backlog_done/backlog_AD.md` **ADM-21** — đọc ở **§8.8**, không đọc ở đâu khác
(`work/findings.md` **F-001**). Lời ấy phủ **một** trong năm trạm; bốn trạm còn lại không ghi mốc đổi giờ (chủ quán chốt 2026-09-25), số người trên tổng quan là số thực tế đang làm ở quán (§8.6, chủ quán xác nhận 2026-09-27), do **POS** khai và cập nhật (chủ quán chốt 2026-09-28, đóng **`U-060`**).

**Lời này KHÔNG nói mảng con người lưu ở đâu hay bày thế nào.** Chỗ cất dữ liệu là pha 2, màn hình
là pha 4 (`docs/decisions.md` **ADR-035**). Mục này chỉ nói quán muốn máy làm tới đâu.

**Bổ sung 2026-10-14 — GIAO VIỆC và ĐÀO TẠO cũng ở trong phần mềm** (chủ quán, đóng `U-084` · `U-086`; nguyên văn
*"có"* cho cả hai). Quán giao việc cho người làm trên máy, và có hướng dẫn công việc cùng theo dõi đào tạo trên máy.
Hai lời chốt **có làm**, chưa chốt **làm gì**: một việc gồm gì, ai giao, ai đánh dấu xong là **U-089**; hướng dẫn dạng
gì, theo dõi gì là **U-090**. **Lượt hai 2026-10-14 (T-182):** **chỉ chủ quán và POS** được giao việc; hướng dẫn công
việc là **chữ, ảnh, video, theo từng việc**. Vế còn thiếu vẫn ở U-089 (một việc gồm gì, ai đánh dấu xong) và U-090
(theo dõi ghi gì). **Lượt ba 2026-10-14 (T-183), đóng cả hai câu:** **chủ quán và POS tạo, sửa, xoá việc giao, và
chủ quán và POS đánh dấu xong** (U-089); **chủ quán hoặc POS ghi nhận xét về người làm và tự đánh giá người ấy làm được
việc hay chưa**, cũng tạo · sửa · xoá được (U-090). *Cách đọc của phiên:* trường của một việc (nội dung, người nhận,
hạn) và của một ghi nhận đào tạo do thiết kế chọn, chủ quán giao việc ấy cho phiên; *xoá* là ẩn có vết, không xoá cứng
(`docs/product/2-db/01-quy-uoc-du-lieu.md`). Hai thứ này không phải mức thứ tư của bảng ba mức ở trên — đó là cách đọc của phiên.

**Lượt năm 2026-10-14 (T-187, đóng `U-091`; chủ repo trả lời trong hội thoại: *"từng việc được giao"*).** Hướng dẫn
công việc chữ · ảnh · video gắn với **từng việc được giao** — mỗi việc giao mang hướng dẫn của chính nó, không phải một
bản hướng dẫn chung cho một loại công việc.
Từ 2026-12-29 quán có thêm **bài học chung cho cả vị trí**, đứng cạnh hướng dẫn này: lượt 2026-12-29 ở cuối mục.

**Bổ sung 2026-10-24 — hạn hoàn thành của việc giao** (chủ repo, T-246): hạn gồm **ngày và giờ**, và **bắt buộc khi giao việc mới**. Nguyên văn hai câu trả lời: “ngày và giờ”, “bắt buộc khi giao việc”. Chủ repo cho phép Codex thực hiện xuyên DB/API/FE trong lượt này. Lời chưa chỉ định hạn cho các việc đã tồn tại, cũng chưa yêu cầu chỉ được chọn hạn tương lai; thiết kế chuyển tiếp và cách lưu ở ADR-127, không coi là lời chủ quán.

**Lượt 2026-12-03 — trang Nhân viên quản lý nhân viên** (chủ repo, T-393 · T-394, chọn trong câu hỏi có sẵn phương án do
Claude viết; lời của chủ repo, chưa có xác nhận lời đến từ chủ quán). Lời mở, nói về bản mẫu
`docs/product/4-fe/thiet_ke/chu_quan/nhan-vien/nhan-vien.html`: *"tôi muốn page trên có thông tin cả cửa hàng bao nhiêu
nhân viên, giờ mọi người đến, performance của mỗi người chủ quán đánh giá theo ngày tuần tháng tuỳ vào chủ quán quyết
định, tiền công, note, công việc giao cho họ là gì, họ là nhân viên làm được bao lâu, đã training gì cần training cái
gì"*. Bốn lời chọn:

1. **Giờ đến:** chủ quán tick ô *có đi làm* **kèm giờ đến, không bắt buộc** (đóng `U-129`). Một ô vẫn là một người một
   ngày; `C32` (đi muộn không trừ tiền) đứng nguyên, không có ngưỡng đi muộn.
2. **Đánh giá:** chủ quán đánh giá từng người theo kỳ **ngày · tuần · tháng do chủ quán chọn**; mỗi đánh giá là **ba mức
   *Tốt · Đạt · Cần cố gắng* kèm nhận xét chữ**, **chỉ chủ quán xem** — người làm không thấy (đóng `U-130`). Vế *máy
   chỉ đếm, không chấm điểm, không xếp hạng* (§8.6, T-182) đứng nguyên: đánh giá là của chủ quán, không phải máy.
3. **Ngày bắt đầu làm** do chủ quán nhập; **không lưu số điện thoại** của người làm.
4. **Ghi chú của chủ quán** về một người là **sổ ghi chú riêng, chỉ chủ quán**, tách khỏi đào tạo và đánh giá.

*Cách đọc của phiên, chưa phải lời* (**F-004**): đánh giá và ghi chú ẩn thay xoá như mọi ghi nhận
(`docs/product/2-db/01-quy-uoc-du-lieu.md`); *chỉ chủ quán* gồm cả POS không thấy. Đơn giá và cách tính tiền công
(`C26` · `C33`) không còn mở: máy không tính, chủ quán tự điền số (§8.12 điểm 5, 2026-12-10). Sổ việc dựng trang: `work/backlog_done/backlog_NV.md`.

**Lượt 2026-12-29 — bài học theo vị trí** (chủ repo, T-585 · T-587; lời của chủ repo, chưa có xác nhận lời đến từ chủ quán). Lời mở: *"tôi muốn liệt kê những nội dung cần đào tạo"*, *"có thể tôi sẽ quay video để
trên youtube và để link vào đây để nhân viên xem"* (sửa chính tả). Sau khi xem bản mẫu, chủ repo nói *"nhận 3 đề xuất"*:

1. **Bài học chung cho cả một vị trí**, có link YouTube, **đứng cạnh** hướng dẫn gắn từng việc; việc được giao chỉ trỏ tới bài có sẵn (đóng `U-171`).
2. **Người học đọc được lời nhận xét của bài mình học.** Đánh giá theo kỳ và ghi chú riêng vẫn chỉ chủ quán thấy (đóng `U-172`).
3. **Chỉ chủ quán thêm, sửa, ẩn bài học.** Người đứng quầy vẫn ghi nhận xét và đánh giá làm được hay chưa như trước (đóng `U-173`).

Cách làm và những chỗ Claude chọn, chưa phải lời: **ADR-189**. Sổ việc: `work/backlog-dao-tao.md`.

### 8.8 Mức 1 của mảng CON NGƯỜI — **mỗi lần đổi người ở QUẦY là một mốc có giờ**

**Chủ quán chốt 2026-09-20** — câu **`C36`**, hỏi qua `work/backlog_done/backlog_AD.md` **ADM-53** và chuyển về
owner qua **ADM-21** trong cùng ngày. Câu hỏi: *người đứng quầy đổi giữa buổi (A đi ăn, B thay) —
quán có muốn máy ghi lại mốc đổi ấy không?* Nguyên văn lời đáp:

> **"Có — ghi cả mốc đổi, ai vào ai ra lúc mấy giờ."**

Chủ quán tả thêm: **mỗi lần đổi người ở quầy là một mốc có giờ; đơn nào, huỷ nào, hoàn tiền nào
cũng truy ra được người đang đứng lúc ấy.**

Ba điều lời chốt nói, và không điều nào rộng hơn:

| # | Lời chốt nói gì |
|---|---|
| 1 | Máy **ghi lại mốc đổi**, chứ không chỉ giữ người đang đứng lúc này — một mốc đã qua vẫn đọc lại được |
| 2 | Mỗi mốc có **giờ**, và có **cả hai vế**: ai **vào**, ai **ra** |
| 3 | Đọc ngược được: với một đơn · một lần huỷ · một lần hoàn tiền, truy ra **người đang đứng quầy lúc ấy** |

**Phạm vi là trạm `quay`, đúng bằng câu hỏi — đừng đọc rộng ra năm trạm.** Câu `C36` hỏi về người
đứng quầy và lời đáp nói về người đứng quầy. Bốn trạm còn lại của §3 — `trang_banh` · `gap_banh` ·
`canh`+`don_ban` — **không ghi mốc đổi giờ**, chủ quán chốt 2026-09-25
(U-055; nguyên văn “không ghi nôc đổi giờ”). Số người trên tổng quan là số thực tế đang làm ở quán (§8.6, xác nhận
2026-09-27), do POS khai và cập nhật (chủ quán chốt 2026-09-28, đóng U-060).

**Vì sao trạm `quay` là trạm đáng chốt trước:** `docs/decisions.md` **ADR-016** chốt POS ở quầy là
**cửa ghi duy nhất**, và §6.13 chốt quyền huỷ / hoàn tiền gắn **chỗ đứng** chứ không gắn chức vụ.
Cả hai luật ấy hỏi đúng một câu — *ai đang đứng quầy lúc ấy* — và tới trước ngày 2026-09-20 không
dữ kiện nào trả lời được. Lời `C36` là dữ kiện đầu tiên trả lời nó.

**Lời này chốt LUẬT GHI, không chốt hình dạng dữ liệu.** Mốc ấy cất ở đâu, đọc ra bằng đường nào,
bày ở màn nào — pha 2 và pha 4 (`docs/decisions.md` **ADR-035**). Yêu cầu tương ứng ở tầng nghiệp
vụ đã viết sẵn từ **P1-07** (2026-09-07): `docs/product/1-system-design/04-yeu-cau-du-lieu.md`
**`YC-15`** — *trực trạm là một thứ đọc được theo thời điểm*. Lời `C36` **xác nhận** câu ấy, không
thêm một yêu cầu nào.

**Bổ sung của chủ quán 2026-09-25 (T-094):**

- **U-055:** bốn trạm ngoài quầy không ghi mốc đổi giờ. Số người của
  §8.6 hàng 6 là số thực tế đang làm ở quán, do POS khai và cập nhật (đóng **U-060** 2026-09-28); vế đi giao không làm thiếu người
  đã được chủ quán xác nhận lại 2026-09-27, xem §3.
- **U-056:** nguyên văn “pos” — **POS khai mốc đổi người ở quầy**, có giờ,
  ai vào và ai ra theo luật C36.
- **U-057:** lời đầu “POs” được chủ quán làm rõ, ghi nhận 2026-09-27 (T-098):
  “pos khai tên , người giao thực hiện thao tác.” **POS khai tên người thao tác
  ở hai cửa ngoài quầy; người giao thực hiện thao tác đã giao + đã thu tiền.**
  Phân biệt người khai tên với người thực sự bấm: vết *ai bấm* của
  `quality/invariants.md` I-012 là người thực hiện thao tác, không mặc định POS.
  Luồng người giao ở §6.7 và quyền chủ quán sửa giá/thành phần ở §6.17 giữ nguyên.

**Bổ sung 2026-10-09 — nhân viên và chủ quán cho máy biết mình là ai bằng cách CHỌN TÊN** (chủ quán
chốt, đóng `U-075`; nguyên văn *"chọn tên"*). Không mã số, không mật khẩu. Lời không nói máy quầy
dùng chung đổi người thế nào (A đi ăn, B vào thay) ngoài việc chọn tên; mốc đổi người ở quầy vẫn
theo luật `C36` ở trên. ⇒ Mọi việc chỉ chủ quán được làm (đổi mã QR · bấm đối soát xong · huỷ ô
chấm công · sửa số đếm két đã đối soát) chỉ được giữ bằng việc chọn đúng tên — chủ quán đã chọn
cách ấy.

**Sửa 2026-10-14 — mỗi người làm MỘT TÀI KHOẢN, MẬT KHẨU RIÊNG; thay lời *chọn tên* ở trên** (chủ quán, đóng
`U-083`; nguyên văn *"mỗi nhân viên 1 tk có mật khẩu riêng"*). Chủ repo chọn cùng lượt, trong câu hỏi có sẵn phương
án: lời này **thay U-075 hoàn toàn** — mọi người làm, kể cả chủ quán, vào máy bằng tài khoản và mật khẩu riêng; không
còn *ai chọn tên nào máy tin người ấy*. Đoạn *chọn tên* ngay trên giữ làm vết, không còn là luật. Ai tạo tài khoản,
quên mật khẩu thì sao, máy quầy dùng chung đổi người thế nào và mốc `C36` gắn vào đâu là **U-088**. Hệ quả cho thiết
kế và code đã dựng theo `U-075` (T-143): `docs/decisions.md` **ADR-104**.

**Lượt hai 2026-10-14 — tài khoản làm thế nào** (đóng `U-088`; nguyên văn *"người làm tự làm mật khẩu. dùng google
mail quên tự đặt lại"*, chủ repo chọn ba vế trong câu hỏi có sẵn phương án):

1. **Người làm tự đăng ký**; tài khoản chỉ dùng được sau khi **chủ quán duyệt** và gán vai.
2. **Người làm tự đặt mật khẩu** của mình.
3. Mỗi tài khoản gắn một **Gmail**, và Gmail **chỉ để nhận thư đặt lại mật khẩu** khi quên — người làm tự đặt lại.
   Đăng nhập vẫn bằng tài khoản và mật khẩu của hệ thống, không phải đăng nhập bằng Google.
4. Ở **máy quầy dùng chung**, người trước **đăng xuất**, người sau **đăng nhập**, và **lần đăng nhập ấy là mốc đổi
   người ở quầy** của `C36` (ai vào, ai ra, lúc mấy giờ).

*Cách đọc của phiên, chưa ai xác nhận:* đặt lại mật khẩu qua thư cần mạng và một dịch vụ gửi thư — mất mạng thì không
đặt lại được, đó là một phụ thuộc ngoài mới; màn trạm chỉ đọc giữ công khai như hiện nay.

**Lượt ba 2026-10-27 — đăng nhập bằng SỐ ĐIỆN THOẠI hoặc GMAIL, và KHÁCH cũng có tài khoản** (T-262; chủ repo chuyển
lời chủ quán trong hội thoại — *"đăng nhập thật bằng số điện thoại hoặc Gmail"* — và chọn từng vế trong câu hỏi có sẵn
phương án; chủ repo xác nhận lời đến từ chủ quán). **Thay vế 3 của lượt hai** ở chỗ *đăng nhập bằng gì*; vế 1, 2, 4
giữ nguyên cho người làm.

1. Người làm, chủ quán **và khách** đăng nhập bằng **số điện thoại hoặc địa chỉ Gmail**, kèm **mật khẩu**. Gmail là một
   **địa chỉ gõ vào ô**, không phải nút *Đăng nhập với Google*; không có mã OTP.
2. Đăng ký khai **số điện thoại hoặc Gmail — một trong hai là đủ**. Gmail vẫn là đường tự đặt lại mật khẩu khi quên.
3. **Khách đăng nhập là tuỳ chọn**: quét QR và đặt món trên web vẫn chạy khi chưa đăng nhập.
4. Khách tự đăng ký là **dùng được ngay**, không chờ chủ quán duyệt (người làm vẫn chờ duyệt như vế 1 lượt hai).
5. Khách đã đăng nhập được: **xem lại đơn đã đặt**, và máy **nhớ tên, số điện thoại, địa chỉ giao** để khỏi gõ lại.

Chỗ lời chưa phủ — người chỉ khai số điện thoại quên mật khẩu, đơn nào vào lịch sử, nhớ một hay nhiều địa chỉ, khách
muốn xoá tài khoản — là `U-105` … `U-108` ở `docs/product/99-unknowns.md`; `U-107` và `U-108` đã đóng ở *lượt bảy*
bên dưới (2026-12-10). Thiết kế: `docs/decisions.md` **ADR-131**.

**Lượt bốn 2026-10-28 — KHÁCH được đăng ký và đăng nhập bằng nút Google** (T-267; chủ repo chọn trong câu hỏi có sẵn
phương án: đặt nút *"chỉ trang khách"*, *"đồng ý đổi"* quyết định cũ). **Thay vế 1 lượt ba ở chỗ *"không phải nút Đăng
nhập với Google"*, chỉ cho khách:** ở trang đăng ký và đăng nhập của khách có nút Google — bấm là máy dùng tài khoản
Google đang đăng nhập trên trình duyệt, tạo tài khoản khách nếu chưa có rồi đăng nhập luôn. Người làm và chủ quán vẫn
đăng nhập như lượt ba, không có nút Google. Mọi vế khác của lượt ba giữ nguyên. Thiết kế: `docs/decisions.md`
**ADR-132**.

**Lượt năm 2026-10-29 — Gmail khách tự gõ phải được xác nhận qua thư** (T-270; chủ repo hỏi *"có tự gửi email để
xác nhận email có là đúng hay không"* rồi chọn trong câu hỏi có sẵn phương án): khách đăng ký bằng Gmail kèm mật khẩu
thì máy **gửi thư có link xác nhận, link sống 24 giờ**; khách **vẫn dùng được ngay** (vế 4 lượt ba giữ nguyên), còn
Gmail ấy **chờ xác nhận** cho tới khi bấm link. **Chỉ khách**; người làm vẫn do chủ quán duyệt tay. Gmail lấy từ nút
Google đã được Google xác nhận nên không gửi thư. Thiết kế: `docs/decisions.md` **ADR-133**.

**Lượt sáu 2026-11-01 — Nút Google xuất hiện ở CẢ HAI trang; Gmail chưa có vai làm việc đi về không gian khách; chủ quán cấp quyền sau** (T-278; chủ repo trả lời `U-111` trong hội thoại hai lượt liên tiếp — đóng câu). Nguyên văn hai câu:

> Lượt một (trả lời câu *"Người làm bấm nút Tiếp tục với Google ở `/dang-nhap` thì máy xử sao?"*): *"cho đang kí bằng gmail không cần duyệt"*.
> Lượt hai (chọn giữa *dùng ngay như khách* và *vai trò nhân viên mặc định*): *"Dùng ngay như khách; chủ quán cấp quyền làm việc khi cần"*.

**Thay vế 1 lượt bốn ở chỗ *"chỉ trang khách"*:** nút Google xuất hiện ở `/dang-nhap` (người làm, chủ quán) và `/khach/dang-nhap` (khách). Mọi vế khác của lượt bốn, lượt năm giữ nguyên — Gmail lấy từ nút Google đã được Google xác nhận nên không gửi thư.

Ba điều lời chốt nói, và không điều nào rộng hơn:

1. **Gmail chưa có vai làm việc dùng ngay như khách** — máy mở phiên khách (hoặc tạo `customer_account` mới) đúng như vế lượt bốn; không chờ chủ quán duyệt. Lời đáp lượt một là *không cần duyệt* ở nhánh **khách**, không phải *nâng Gmail thành tài khoản người làm không cần duyệt*.
2. **Chủ quán cấp quyền làm việc khi cần** — một hành động thủ công của chủ quán gắn Google đã biết với một tài khoản `account` đã có. Vế 1 lượt hai (2026-10-14) giữ nguyên: **mọi tài khoản `account` vẫn do chủ quán tạo/duyệt**; Google không bao giờ tự tạo tài khoản người làm, không bao giờ nâng tài khoản khách thành người làm.
3. **Nút Google ở `/dang-nhap` không mở trực quầy** — vế 4 lượt hai (2026-10-14, *đăng nhập ở quầy là mốc đổi người*) giữ nguyên: chỉ form mật khẩu có checkbox *tại quầy* nên tài khoản `account` muốn đứng quầy vẫn đăng nhập bằng mật khẩu. Người làm chỉ có Google thì đặt mật khẩu trước (qua đường quên mật khẩu bằng Gmail đã có, hoặc đường tự đặt khi đang có phiên khi mở lát sau).

Chỗ lời chưa phủ — thao tác chủ quán ở trang nhân viên gắn Google vào `account` lấy sub bằng cách nào (chủ quán nhập sub tay, hay mời nhân viên bấm nút Google ngay tại máy chủ quán), chủ quán muốn gắn Google của chính mình để khỏi cần mật khẩu, Gmail chưa xác nhận có được chấp nhận gắn không — là một ADR phụ khi mở cửa gắn ấy; cho tới đó cửa chưa thi công, chủ quán đăng nhập bằng mật khẩu. Thiết kế toàn luồng: `docs/decisions.md` **ADR-135**.

**Lượt bảy 2026-12-10 — KHÁCH tự đổi thông tin đăng nhập, tự xoá tài khoản, nhớ NHIỀU địa chỉ giao** (T-435; chủ
repo trả lời `U-126`, `U-108`, `U-107` trong hội thoại khi xem bản thử trang tài khoản khách, rồi chọn ba vế thi công
trong câu hỏi có sẵn phương án — phương án do Claude viết sẵn; câu ghi *ai trả lời: chủ quán* nhưng lời là của chủ repo,
chưa có xác nhận lời đến từ chủ quán). Nguyên văn:

> `U-126`: *"được quyền đổi nhưng cần phải kiểm tra với hệ thống . xem email hay số điẹn thoại bị trùng hay không."*
> `U-108`: *"để hoj xoá nhưng vẫn lưu trong databáse để tôi biết cần note lại là chủ tài khoản đã xoá."*
> `U-107`: *"nhớ nhiều địa chỉ giao và họ có thể chọn đôi khi họ ship cho con hoặc người thân của họ hãy để cho khách cập nhật thêm điều đó"*
> Ba vế chọn: *"Nhập mật khẩu + xác nhận Gmail"* · *"Được đăng ký mới"* · *"Tối đa 5, khách chọn mặc định"*.

1. **Khách tự đổi tên, số điện thoại và Gmail của tài khoản.** Số và Gmail mới **không được trùng** với tài khoản khách
   khác. Đổi số hay Gmail phải **gõ mật khẩu hiện tại**. Gmail mới nhận **thư xác nhận, link 24 giờ** như lúc đăng ký
   (lượt năm); trong lúc chờ, **Gmail cũ vẫn dùng đăng nhập**. Số điện thoại không có OTP (lượt ba) nên chỉ kiểm trùng.
2. **Khách tự xoá tài khoản.** Máy **không xoá khỏi database**: tài khoản ở lại, **ghi rõ chủ tài khoản đã xoá** để chủ
   quán biết. Tài khoản đã xoá **không mở lại được**; số và Gmail của nó **được dùng đăng ký một tài khoản mới, trống**.
   Đơn cũ vẫn ở trong sổ của quán.
3. **Mỗi tài khoản nhớ tối đa 5 địa chỉ giao**, khách **tự thêm, sửa, bỏ** ở trang tài khoản — để giao cho mình, cho con
   hay người thân. Khách **chọn một địa chỉ làm mặc định**; form đặt món điền sẵn địa chỉ mặc định và cho đổi sang địa chỉ
   khác đã nhớ. Phương án đã chọn có nêu mỗi địa chỉ một **tên gợi nhớ** (*Nhà*, *Con gái*…) cùng người nhận, số, địa chỉ.

*Cách đọc của phiên* — **chủ repo xác nhận cả bốn cùng ngày** (T-436, chọn trong câu hỏi có sẵn phương án do Claude
viết, hai lượt): tên tài khoản đổi tự do, không cần mật khẩu, không kiểm trùng; khách đổi Gmail lấy từ nút Google thì
Gmail mới vẫn qua thư xác nhận, và xoá xong thì cùng tài khoản Google ấy **tạo được tài khoản mới** (*"Tạo mới được;
Gmail mới qua thư"*); xoá tài khoản phải **gõ mật khẩu hiện tại** và **đăng xuất mọi máy** (*"Gõ mật khẩu, đăng xuất mọi
máy"*); sửa địa chỉ ở form đặt **chỉ cho đơn ấy**, không ghi ngược vào sổ — muốn nhớ thì khách thêm ở trang tài khoản
(*"Chỉ cho đơn ấy"*).

**Hai vế thêm cùng lượt T-436 (chủ repo chọn):** tài khoản tạo bằng nút Google không có mật khẩu thì đổi số, đổi Gmail
hay xoá tài khoản bằng cách **bấm lại nút Google** thay cho gõ mật khẩu (*"Bấm lại nút Google"*); khách bỏ địa chỉ đang
là mặc định mà sổ còn địa chỉ khác thì **địa chỉ thêm sớm nhất còn lại thành mặc định** (*"Địa chỉ cũ nhất thành mặc
định"*). Thiết kế: `docs/decisions.md` **ADR-156**.

**Chủ quán biết khách đã xoá tài khoản** (đóng `U-134`, cùng ngày, T-436; chủ repo viết *"thêm pop update để xoá"* rồi chọn
*"Báo bật lên cho chủ quán"* trong câu hỏi có sẵn phương án do Claude viết): khi một khách tự xoá tài khoản, **trang chủ
quán hiện một thông báo bật lên** cho biết khách ấy đã xoá. *Cách đọc của phiên, chưa ai xác nhận:* thông báo hiện ở mọi
trang chủ quán cho tới khi chủ quán bấm *Đã biết*, chỉ chủ quán thấy (không người đứng quầy), ghi tên khách, số và Gmail
cũ, giờ xoá; máy không đẩy tin ra ngoài app.

**Lượt tám 2026-12-25 — trang đăng nhập RIÊNG cho nhân viên; trang mặc định là của KHÁCH; Google đứng quầy được** (T-548;
chủ repo nói trong hội thoại rồi chọn bốn câu có sẵn phương án do Claude viết). Nguyên văn:

> *"làm trang đăng nhập cho nhân viên riêng . còn ai dùng trang đăng nhâpj mặc định là khách. người đăng nhập bằng google
> băng trang đăng nhập nhân viên được đứng quầy"*
> Bốn câu chọn: *"Gửi yêu cầu, chờ duyệt"* · *"Tự gắn sau khi đăng nhập"* · *"Đổi: /dang-nhap là khách"* · *"Ghi thiết kế,
> xếp vào hàng chờ"*.

1. **Hai trang, hai loại người.** `/dang-nhap` là trang của khách; nhân viên và chủ quán có địa chỉ riêng `/nhan-vien/dang-nhap`.
   Trang nào mở không gian ấy: nút Google ở trang khách không bao giờ mở phiên làm việc.
2. **Google chưa gắn tài khoản làm việc, bấm ở trang nhân viên** thì máy ghi một **yêu cầu chờ duyệt** như đăng ký nhân viên
   hiện nay; chủ quán duyệt và chọn vai xong thì người ấy vào được bằng Google. **Thay vế 1 lượt sáu** ở trang nhân viên;
   vế 1 lượt hai (tài khoản làm việc chỉ dùng được sau khi chủ quán duyệt) giữ nguyên.
3. **Người đã có tài khoản mật khẩu tự gắn Google của mình** sau khi đăng nhập. **Thay vế 2 lượt sáu** ở chỗ chủ quán gắn hộ.
4. **Đăng nhập bằng Google ở trang nhân viên được đứng quầy.** **Thay vế 3 lượt sáu.** Lần đăng nhập ấy vẫn là mốc đổi người ở
   quầy như vế 4 lượt hai.
5. **Gỡ Google đã gắn:** *"cả hai, chủ quán và chính người ấy đều gỡ được"* (chủ repo, cùng ngày, đóng `U-157`, T-566).
6. **Từ chối nhầm thì chủ quán duyệt lại; từ chối phải ghi lý do** (chủ repo 2026-12-28, đóng `U-158`, T-582). Lời, đã sửa lỗi gõ:
   *"duyệt lại. khi từ chối có note lại với lý do từ chối để biết từ chối nhầm hay vì lý do gì khác"*. Claude suy ra, chủ repo xác nhận cùng ngày (*"ba điều đó đúng ý tôi"*): áp cho mọi yêu cầu
   đăng ký làm việc, không riêng yêu cầu bằng Google; lý do là bắt buộc; chỉ chủ quán đọc lý do, người bị từ chối thì không.

**Chủ repo xác nhận 2026-12-25** (T-565, *"ba điều đó đúng ý tôi"*) ba điều phiên trước suy ra: đứng quầy bằng Google vẫn phải tick *Đăng nhập tại quầy* như form mật khẩu; tự gắn Google
phải gõ lại mật khẩu hiện tại, vì máy quầy dùng chung có thể còn phiên của người trước; trang đăng ký cũng tách theo cùng cách.
Thiết kế: `docs/decisions.md` **ADR-183**.

**Lời này KHÔNG chạm chấm công.** *Lúc này ai đứng quầy* và *hôm nay người này làm mấy giờ* là hai
câu khác nhau; câu thứ hai là mức 2 của §8.7 đã có lời đáp `C30` · `C31` · `C32` ngày 2026-09-25 ở §8.7; các vế còn thiếu
ở `work/backlog_done/admin-questions.md` §3.

### 8.9 Sản phẩm — câu trả lời D37–D43

**Chủ quán trả lời 2026-09-25 (T-092).** Đây là dữ kiện về quán; những vế chưa
rõ bên dưới chưa đủ để chốt cách thực hiện trong phần mềm. (D41 có thêm lời 2026-10-12, xem dòng của nó.)

| Câu | Dữ kiện chủ quán cung cấp |
|---|---|
| D37 | Hiện tại chưa bán thêm gì ngoài các món đã nêu; tương lai sẽ bán thêm. Chưa nêu tên nước uống hoặc món mới. |
| D38 | Gần Tết sẽ bán thêm đặc sản vùng miền. Chưa nêu món cụ thể hoặc trả lời vế chỉ bán cuối tuần. |
| D39 | Một năm đổi giá một lần. Chưa nêu thời điểm trong ngày; không suy thành máy chỉ cho đổi mỗi năm một lần. |
| D40 | Chủ quán đổi giá. Đây là quyền đổi bảng giá, chưa phải quyền giảm giá riêng cho khách ở D41. |
| D41 | Đôi khi giảm giá cho khách quen. Chủ quán trả lời U-058 ngày 2026-09-25: “chủ quán” — chủ quán được giảm giá. Bổ sung 2026-09-27 (T-099): “ghi tên người tôi sẽ nhập số tiền giảm gía”; chủ quán làm rõ tên là **tên khách được giảm giá**, số tiền giảm áp dụng **cả đơn**. Chủ quán nhập số tiền giảm, không tính theo phần trăm. **Tái xác nhận 2026-09-27 (T-102): “ghi tên khách được giảm giá; chủ quán nhập số tiền giảm cho cả đơn”.** Chủ quán gửi lại đúng lời ấy lần thứ ba 2026-09-28 (T-118), lần thứ tư 2026-09-30 (T-124) và lần thứ sáu 2026-10-12 (T-173). **Đóng U-058 2026-10-12** — *lời chọn* của chủ repo trong câu hỏi có sẵn phương án: giảm giá cả đơn **có trong bản bán hàng đầu tiên**, **không trần** số tiền giảm, **không bắt ghi lý do**. *Cách đọc của phiên:* số giảm không vượt tổng đơn (tiền phải trả không âm). |
| D42 | Nguyên văn: “không.” Câu hỏi gồm combo, suất trẻ em, suất lớn / nhỏ. Chủ quán sửa vế combo ngày 2026-09-25 (U-059): “có combos”. Quán có combo; không dùng lời “không” trước đó để xoá suất Đầy đủ ở §4.3–§4.9. Chưa có danh mục combo mới, thành phần hay giá mới. |
| D43 | Menu QR cho khách cần ảnh món. Chưa chốt quyền sửa ảnh. Thứ tự hiển thị chốt 2026-12-29: chủ quán tự xếp (lượt mười ở cuối mục). |

**Những điều chưa suy ra:** D37–D38 chưa chốt danh mục, giá, thời điểm đưa vào
phần mềm hay mở chức năng thêm món của §6.12. D39 không tự thay luật được sửa
giá giữa buổi (§6.17). D41 mở lại giả định không có giảm giá trong BA §4.11;
không tự cho khách gửi giá hoặc cho người đứng quầy đặt giá tuỳ ý. D42 chưa đủ
để xoá suất Đầy đủ. Các vế hỏi tiếp ở `work/backlog_done/admin-questions.md` §3 và
`docs/product/99-unknowns.md` U-058; vế combo đã xác nhận có, xem §8.9.

**Bổ sung 2026-10-14 — chủ quán CẦN tự quản lý menu trong phần mềm** (đóng `U-082`; lời chủ quán chỉ chép lại câu
hỏi, *lời chọn* của chủ repo trong câu hỏi có sẵn phương án: **có, cả bốn**): **thêm · xoá món**, **danh mục món**,
**danh sách combo**, **danh sách topping**. *Topping* ở đây là tuỳ chọn phụ thu của §4.4 · §4.6, không phải một món có
giá riêng. *Cách đọc của phiên, chưa ai xác nhận:* *xoá món* là ngừng bán · ẩn, không xoá cứng
(`docs/product/2-db/01-quy-uoc-du-lieu.md`); giá combo vẫn là tổng thành phần (§4.7); lời này không chạm §6.12 (món
ngoài bảng giá gõ tay ở quầy). Danh mục gồm những nhóm nào thì lời không nói.

**2026-10-24 — BÁN LẠI MÓN ĐÃ NGỪNG** (T-243, đóng `U-104`; chủ repo trả lời trong hội thoại). Nguyên văn: *"trả lời có"*, rồi *"giữ món cũ cùng
tên, cùng thành phần, cùng lịch sử"*. ⇒ Chủ quán **bán lại được** một món đã ngừng bán, và bán lại là đưa
**chính món ấy** trở lại menu — không tạo món mới, không đổi tên, không đổi thành phần, đơn cũ và lịch sử sửa của món giữ
nguyên. *Cách đọc của phiên, chưa phải lời chủ repo* (**F-004**): bán lại mang lý do và để lại vết như mọi lần sửa menu
(`quality/invariants.md` I-018); mốc ngừng bán cũ không mất mà nằm trong vết; món đã bán lại thì ngừng bán lần nữa
được.

**2026-10-19 — QUẢN LÝ TOPPING** (T-210; chủ repo trả lời trong hội thoại, chọn trong câu hỏi có sẵn phương án). Ba vế:

1. Chủ quán **thêm lựa chọn vào nhóm có sẵn** (ví dụ một loại nhân mới vào nhóm *Nhân*); **không** tạo nhóm mới.
2. Lúc thêm một lựa chọn, **chủ quán tích** lựa chọn ấy có cho chọn nhóm khác hay không (ví dụ loại nhân mới có cho chọn
   *Lượng nhân* không) — luật 3 của §4.6 thành một ô chủ quán đặt cho từng lựa chọn, *Chay* cũ vẫn không cho.
3. Phụ thu của lựa chọn mới tính **như lựa chọn cũ** — một mức cho **mỗi phần nhận nhân**, máy nhân theo suất (luật 5 §4.6).
   Chủ quán **ẩn** được một lựa chọn không bán nữa (kèm lý do, bật lại được); khách không chọn được lựa chọn đã ẩn, đơn cũ
   giữ nguyên.

*Cách đọc của phiên, chưa ai xác nhận:* lựa chọn đang là mặc định của nhóm (§4.6 luật 8) không ẩn được — ẩn nó thì màn gọi
món chọn sẵn một thứ khách không chọn được; muốn ẩn thì đổi mặc định trước (chưa có cửa đổi mặc định; hỏi ở `U-178`).

**Lượt năm 2026-10-14 — GIÁ COMBO ĐẶT RIÊNG** (T-187, đóng `U-092`; chủ repo trả lời trong hội thoại: *"Giá combo đặt
riêng"*). Chủ quán đặt **một giá riêng** cho mỗi combo; giá ấy **không** cộng từ giá các món trong combo — câu *giá
combo vẫn là tổng thành phần* ở đoạn trên là cách đọc cũ, bỏ. **Chủ repo trả lời
cùng ngày (T-188):** tuỳ chọn phụ thu (§4.4) khách chọn trong một combo **có cộng thêm** vào giá combo; giá combo
**không đổi giữa buổi** — chủ quán sửa giá combo ngoài buổi bán.

**Lượt bảy 2026-10-15 — NHÂN VÀ PHỤ THU TRONG COMBO** (P3A-06; chủ repo trả lời trong hội thoại, nguyên văn *"mỗi 1
combos tôi sẽ tự đưa giá"*, rồi chọn trong câu hỏi có sẵn phương án). Ba vế:

1. **Giá mỗi combo do chủ quán tự đưa** — nhắc lại lời đóng `U-092`; không combo nào có sẵn trong bảng giá §4.2–§4.8.
2. **Khách chọn nhân riêng cho từng món trong combo** — combo gồm suất bánh cuốn và suất trứng thì mỗi suất chọn loại
   nhân và lượng nhân của nó. Luật 7 của §4.6 (*một dòng đơn một loại nhân*) không áp cho cả combo như một khối.
3. **Phụ thu trong combo do chủ quán đặt, theo từng món trong combo** — không đếm *+1.000 mỗi phần nhận nhân* của §4.4.
   Chủ quán đặt, cho từng món của một combo, mức phụ thu của mỗi lựa chọn; món nào khách chọn gì thì cộng mức chủ quán
   đặt cho lựa chọn ấy của món ấy vào giá combo. Câu *phụ thu cộng thêm vào giá combo* của lượt T-188 đứng nguyên;
   lượt này nói cộng **bao nhiêu**.

*Combo* ở lượt này là combo chủ quán lập (`quality/invariants.md` `I-032`). **Từ 2026-10-25 (T-244 · T-250,
ADR-129) bảy suất *Combo "Đầy đủ" · Suất giò · Suất trứng* của §4.3–§4.5 cũng là `menu_combo`** và chịu
đúng ba luật của lượt này: mỗi suất con chọn nhân riêng, phụ thu đặt theo từng món con, cộng mỗi suất một
lần. Ô giá §4.3 cột *Chay* (26.000 · 21.000 · 20.000) là *giá khi mọi suất con cùng một nhân*; bảng phụ
thu §4.4 cột *Combo* cho ba ô ấy đọc lại thành *hệ quả §4.6 khi tổ hợp đồng nhất* — ô *Suất Đầy đủ Thịt
Thường = 26.000 + 4 × 1.000 = 30.000* vẫn khớp §4.3 vì ba bánh × 1.000 + một trứng × 1.000 = ×4.

*Cách đọc của phiên, chưa ai xác nhận:* tổ hợp lựa chọn của mỗi món trong combo theo đúng luật của món ấy (luật 3 · 7
của §4.6 áp **từng món** — *Chay + Nhiều nhân* vẫn bị từ chối).

**Lượt tám 2026-10-15 — BÁN COMBO** (P3A-11; chủ repo trả lời trong hội thoại, chọn trong câu hỏi có sẵn phương án; đóng
`U-096`). Bốn vế:

1. **Lựa chọn chủ quán chưa đặt mức thì cộng 0đ** — combo vẫn bán được; không chờ chủ quán đặt đủ mức.
2. **Món có từ hai suất trở lên trong combo: mỗi suất chọn nhân riêng** — combo có hai suất trứng thì suất này chọn được
   khác suất kia.
3. **Mức phụ thu cộng mỗi suất một lần** — hai suất trứng cùng chọn một lựa chọn có mức thì cộng mức ấy hai lần; không nhân
   thêm theo số phần nhận nhân trong suất (vế 3 lượt bảy).
4. **Mức phụ thu trong combo khoá như giá combo** — chỉ đổi ngoài giờ bán, có lý do, có vết.

**Lượt chín 2026-11-10 — SỬA COMBO** (T-315; chủ repo trả lời trong hội thoại, chọn trong câu hỏi có sẵn phương án). Ba vế:

1. **Đổi món hoặc số suất trong combo chỉ làm ngoài giờ bán** — trong giờ bán thì từ chối, giống đổi giá combo; khác luật
   đổi thành phần suất của `U-018` (nhắc rồi vẫn cho lưu).
2. **Ảnh combo do chủ quán tải lên từ máy**, hệ thống lưu lại, và trang khách hiện đúng ảnh ấy.
3. **"Giá" khi sửa combo là giá combo và mức phụ thu theo món** đã có (vế 3 lượt bảy, vế 4 lượt tám) — không có giá riêng
   cho từng món trong combo; lời đóng `U-092` đứng nguyên.

*Cách đọc của phiên, chưa ai xác nhận:* đổi món trong combo cũng có lý do và có vết như đổi giá combo; đổi **tên** combo
chưa được hỏi giờ bán.

**Lượt mười 2026-12-29 — BỐN TRANG SOẠN MENU, THỨ TỰ MÓN, HIỆN LẠI CÁI ĐÃ ẨN** (T-589 · T-590; lời của chủ repo, chưa có xác nhận lời đến từ
chủ quán). Claude nêu ba câu, mỗi câu kèm một đề xuất; chủ repo trả lời trong hội thoại: *"đồng ý hãy tiếp tục"* (sửa chính tả). Đọc là nhận cả ba:

1. **Nhóm trang soạn menu còn bốn trang**, *Danh mục* nằm trong trang *Sản phẩm*; mỗi việc chỉ sửa ở một trang; nhóm đổi tên từ *Bán hàng* thành
   *Thực đơn* (đóng `U-175`; đây là bố cục trang, không phải luật bán hàng).
2. **Chủ quán tự xếp thứ tự** danh mục và món trên menu khách; combo vẫn luôn đứng dưới món lẻ như §4.9 (đóng `U-176`, và vế *thứ tự hiển thị* còn mở ở D43).
3. **Combo và danh mục đã ẩn thì hiện lại được**: hiện lại đúng cái cũ, có lý do; hiện lại combo thì máy nhắc xem lại giá (đóng `U-177`).

Lời ngắn hơn quyết định: chủ repo nhận cả gói, không nói riêng từng câu. Cách làm từng trang, gồm trạng thái *chưa bán* của món và combo mới, vẫn là đề xuất của Claude ở
`docs/product/4-fe/thiet_ke/styke/ban-hang/`.

*Cùng ngày, sau khi có bản bấm thử bốn trang (T-593):* chủ repo nói *"ok hãy làm backlog"*, đáp lại câu *"Nếu ưng, tôi chia thành từng bước để dựng trang thật"*. **Suy ra của Claude:** nhận bản thử làm mẫu để dựng, gồm món và combo mới
bắt đầu ở *chưa bán*, nút gỡ thứ gắn nhầm, và danh sách combo cần xem lại giá. Lời không nhắc riêng từng thứ ấy. Cách làm ở **ADR-190**. Đổi lựa chọn mặc định của một nhóm không có trong bản thử nên chưa có lời: **U-178**.


### 8.10 Tài chính — câu trả lời E44–E51

**Quy tắc hiện hành bổ sung 2026-10-24 — T-248, chủ repo chọn trong hội thoại:** cho phép tiền mua nguyên liệu trong trang Khoản chi, theo mục và khoản con của bản thiết kế. Quy tắc này thay vế cũ loại tiền hàng khỏi Khoản chi bên dưới; lương vẫn ở luồng người làm. Khoản chi được xoá mềm có lý do, giữ lịch sử; chặn xoá khi ngày chi đã đối soát, kể cả tiền riêng. Mục chi/khoản con còn khoản chi chưa xoá ở bất kỳ ngày nào thì không xoá được (lựa chọn chủ repo trong T-247 được giữ khi triển khai thật). Không tự gán nguồn két cho mục nguyên liệu: tạo mục vẫn phải khai rõ nguồn. Không ghi tiền mua nguyên liệu lần thứ hai trong một luồng khác để cộng trùng; sổ lượng nguyên liệu vẫn chỉ theo dõi lượng.

**Lượt 2026-11-22 — gộp Kho và Nguyên liệu vào Khoản chi** (T-363; chủ repo trả lời trong hội thoại, phần lớn chọn
trong câu hỏi có sẵn phương án; chưa có xác nhận lời đến từ chủ quán). Bảy vế:

1. **Nguyên liệu ở trang Khoản chi và nguyên liệu ở sổ §8.4 là cùng một thứ.** Nguyên văn: *"cùng 1 thứ tôi muốn gộp kho
   và khoản chi luôn"*.
2. **Trang Khoản chi thay cả trang Kho lẫn trang Nguyên liệu.** Chủ quán ghi tiền mua, ghi lượng mua vào và lượng đã dùng
   mỗi ngày, đặt tỉ lệ nhắc, xem số còn và ước tính — tất cả ở một trang; hai trang kia bỏ khỏi menu. Nguyên văn:
   *"không dùng trang nguyên liệu chỉ dùng trang khoản chi"*, rồi chọn *"Đúng, gộp cả ba"*. Quy tắc T-248 bên dưới vẫn
   đứng: tiền chỉ ghi một lần ở khoản chi, lượng vẫn là con số người gõ của §8.4 — gộp **trang**, không gộp hai con số.
3. **Ngày nhập hàng ghi riêng trên khoản chi mua nguyên liệu**, khác ngày chi tiền; mặc định bằng ngày chi, sửa được;
   lịch sử mua nhóm theo ngày nhập.
4. **Số hàng còn là hiệu số máy tính** — tổng mua vào trừ tổng đã dùng, như trang Kho đang hiện; có thể âm khi sổ ghi thiếu.
5. **Máy hiện *ước tính còn dùng N ngày***: số còn chia mức dùng mỗi ngày; mức dùng là **trung bình của 7 ngày gần nhất có
   ghi lượng dùng**, ngày không ghi thì bỏ qua. Chỉ để xem: không nhắc, không chặn bán. Lời này sửa vế *không có dự kiến
   hết* của trang kho (ADR-103 điểm 4), không lật `U-045`: chủ quán vẫn tự kết luận thiếu hay đủ.
6. **Xoá một nguyên liệu đã có tiền chi hoặc lượng ghi = ngừng dùng, giữ lịch sử**: nó biến khỏi danh sách và sổ ghi;
   tiền đã chi và lượng đã ghi giữ nguyên, vẫn vào tổng cũ.
7. **Thêm nguyên liệu mới kèm tiền mua bằng một lần bấm**: thành công cả hai hoặc không có gì.

**Lượt hai cùng ngày** (KC-01; chủ repo chọn trong câu hỏi có sẵn phương án, xác nhận cả bốn cách đọc phiên đã nêu):

8. **Mục chi nào theo dõi lượng do chủ quán chọn lúc tạo mục**, như chọn nguồn tiền, không đổi được sau; ví dụ *Mua nguyên
   liệu* và *Đồ dùng cho quán* có theo dõi, *Điện* thì không. Chỉ thứ thuộc mục có theo dõi mới có số còn, ước tính, sổ lượng.
9. **Các thứ đã có trong sổ do chủ quán tự xếp vào mục**, mỗi thứ một lần; trước khi xếp, trang hiện nhóm *Chưa xếp mục* và
   sổ vẫn ghi được. Máy không tự tạo mục, không đoán nguồn tiền.
10. **Hộp ghi chi mua có ô lượng tuỳ chọn, hiện và đặt con số *mua vào* của ngày nhập** — người gõ tổng của ngày (sáng 5,
    chiều mua thêm 3 thì sửa thành 8); con số trong sổ luôn đúng như người gõ, máy không cộng dồn. Bỏ trống thì sổ không đổi.
11. **Bốn cách đọc được xác nhận** (*"Đúng cả bốn"*): đổi tên ở Khoản chi là đổi tên của chính thứ trong sổ; vế 6 chỉ áp cho
    thứ có theo dõi lượng — khoản con khác (điện, nước…) vẫn bị chặn xoá khi còn khoản chi (T-247); chưa đủ 7 ngày có ghi
    dùng thì trung bình trên số ngày đang có; không có ngày nào hoặc mức dùng bằng 0 thì hiện *chưa tính được*.

**Lượt ba cùng ngày** (duyệt ADR-147; chủ repo chọn trong câu hỏi có sẵn phương án):

12. **Một thứ chỉ nằm dưới một mục chi.**
13. **Chuyển được một thứ sang mục khác** (ví dụ *Túi bóng* từ *Mua nguyên liệu* sang *Đồ dùng cho quán*), làm trong đợt này;
    tiền đã chi cũ đi theo thứ sang mục mới.
14. **Ngừng dùng là khoá hẳn phần lượng** — không ghi mới, không sửa con số cũ — nhưng **mở lại được**: thứ quay về đúng mục cũ
    với toàn bộ lịch sử.
15. **Số còn ≤ 0 thì ước tính hiện *Hết theo sổ***; còn lại hiện số ngày một chữ số thập phân, ví dụ *2,5 ngày*.

*Cách đọc của phiên, chưa ai xác nhận:* ai được ghi lượng vẫn như trang Nguyên liệu hiện nay (chủ quán). Phần cơ chế (bảng,
cửa, công thức chi tiết): `docs/decisions.md` **ADR-147**.

**Chủ quán trả lời 2026-09-25 (T-093).** Chuẩn hoá chính tả, giữ nguyên ý;
đây là dữ kiện và nhu cầu, chưa phải thiết kế nghiệp vụ tài chính.

| Câu | Dữ kiện chủ quán cung cấp |
|---|---|
| E44 | Ngoài tiền hàng và lương, các khoản chi được nêu là điện, nước, wifi, xăng xe. |
| E45 | Điện, nước là khoản cố định hằng tháng; giò, trứng, rau, quất là các khoản mua lặt vặt trong ngày. “Cố định” ở đây chưa chốt số tiền không đổi. |
| E46 | Chi lặt vặt dùng tiền riêng của chủ quán. Điện, nước, wifi, xăng xe trả **từ két bán hàng** (chủ quán chốt 2026-09-30, trả lời U-066; nguyên văn “từ két bán hàng”). Tiền ấy — cùng tiền tạm ứng và thưởng của §8.7 — rời két **trong ngày, trước lúc đếm két cuối ngày**, không phải lấy từ tiền cuối buổi đã mang về nhà (chủ repo trả lời 2026-10-01 trong phiên T-125, bằng cách chọn trong các phương án có sẵn). Khoản ấy trừ vào két của **ngày người ghi khai cho khoản**, không phải ngày tiền rời két (chủ quán chốt 2026-10-09, đóng `U-072`; nguyên văn “ngày người ghi khai”). Khoản chi nào ngoài các khoản vừa kể thì chưa nói nguồn. |
| E47 | Muốn xem lãi/lỗ theo ngày. *Công thức 2026-12-23 và 2026-12-24: §8.6 điểm 14, 15.* |
| E48 | Muốn biết cả món bán chạy và giờ đông khách. |
| E49 | Tiền cuối buổi để ở nhà; cần ghi lại đường đi của khoản tiền đó. |
| E50 | Quán có báo thuế. Chưa nêu loại báo cáo, kỳ báo, người nhận hay nhu cầu phần mềm hỗ trợ. |
| E51 | Cần theo dõi việc người đi giao nộp tiền về. Chưa trả lời đã từng nộp thiếu hoặc nộp muộn hay chưa. |

**Giới hạn lời đáp** *(2026-12-23: cách phân bổ chi phí tháng và công thức lãi/lỗ đã có lời, §8.6 điểm 14, 15; khoản chi lớn, xăng xe và loại chi khác: điểm 16, 18)*: chưa chốt chu kỳ wifi/xăng xe, cách phân bổ chi phí tháng
vào lãi/lỗ ngày, công thức lãi/lỗ, cách ghi nhận tiền riêng, người ghi/nhận tiền
cuối buổi, hạn nộp và xử lý thiếu/muộn của người giao. Giò, trứng, rau, quất
là tiền hàng; không suy thành một khoản chi khác để cộng trùng với mua hàng.
Không suy rằng quán không có khoản chi nào khác ngoài danh sách E44, cũng
không suy việc có báo thuế thành yêu cầu phần mềm tự kê khai. Các vế hỏi tiếp
được giữ tại `work/backlog_done/admin-questions.md` §3, nhóm E.

**Bổ sung 2026-10-14 — CHI PHÍ MARKETING là một khoản chi của mảng tài chính** (chủ quán, đóng `U-085`; nguyên văn
*"khoản chi marketing"*): quán ghi chi phí marketing trong phần mềm, như một khoản chi cạnh các khoản `E44`, không
phải một mục riêng có ngân sách hay chiến dịch. Nguồn tiền của khoản ấy (két hay tiền riêng) lời không nói — câu
*khoản chi nào ngoài các khoản vừa kể thì chưa nói nguồn* ở `E46` áp cho nó.

**Lượt năm 2026-10-14 — marketing trả bằng TIỀN RIÊNG** (T-187, đóng `U-093`; chủ repo trả lời trong hội thoại:
*"tiền riêng"*). Chi phí marketing trả từ **tiền riêng của chủ quán**, không rời két bán hàng — nên không vào phép đếm
két cuối ngày (**ADR-074**: nguồn tiền nằm trên loại chi). Khoản ấy có trừ vào lãi ngày (§8.6 điểm 15, 2026-12-24).

**Bổ sung 2026-12-26 — TIỀN THUÊ NHÀ và CÔNG CỦA CHỦ QUÁN** (chủ repo, T-578, đóng `U-161`): cả hai có thật, theo tháng, và trừ vào lãi (§8.6 điểm 26). Thêm vào danh sách của `E44`. Trả từ
két hay tiền riêng thì lời không nói; chủ quán chọn khi tạo loại chi (`E46`).

**Lượt sáu 2026-10-15 — CHỈ CHỦ QUÁN ghi khoản chi** (T-192, đóng `U-095`; chủ repo trả lời trong hội thoại: *"chỉ chủ
quán dc ghi"*). Một khoản chi — mọi loại, kể cả loại trả từ két — chỉ chủ quán ghi được; người đứng quầy không ghi.
*Cách đọc của phiên:* lời nói *ghi*; sửa một khoản đã ghi cũng chỉ chủ quán, vì sửa là ghi lại.

### 8.11 Chat với app — lời 2026-11-01 (CHAT-01)

**Chủ repo chọn trong câu hỏi có sẵn phương án; chưa có xác nhận lời đến từ chủ quán.** Mong muốn gốc: `work/backlog.md`
entry `T-283`.

1. Nhân viên trạm *xác nhận* trên chat **chỉ là tin báo**. Tiến độ vẫn do người điều hành ghi trên màn tay, không ghi qua chat; §5.4 và ADR-011 không đổi. T-308 (2026-11-06) mở riêng thao tác ghi *đã ra bàn* cho chủ quán trên trang Vận hành.
2. *Chủ quán có tất cả các quyền* **không vượt** luật §6.13: chat kiểm quyền đúng như màn tay.
3. Việc **chạm tiền** (thu, huỷ, hoàn, ghi nợ, giảm giá, đối soát) **không** làm qua chat; chat chỉ dẫn sang màn tay.
4. Khách đặt qua chat: **chỉ giao · đến lấy, không bắt đăng nhập**; đơn vẫn qua POS duyệt (§6.2); khách chỉ nói với trợ lý.
5. Không gửi dữ liệu cá nhân (tên, số điện thoại, địa chỉ khách, tên nhân viên) ra dịch vụ AI ngoài; trần chi phí model
   **10 USD/tháng**. Model chưa chọn (`U-112`). *Bổ sung 2026-11-03, chủ repo (T-285):* ba ứng viên DeepSeek, OpenAI
   (chủ repo nói *"chat gpt plus"*; gói ấy không có API, nên là OpenAI API) và Claude Sonnet; chọn sau lượt thử thật qua API.

6. Nhân viên đọc và bấm hộp tin trên **điện thoại riêng**, đăng nhập tài khoản của mình.

7. **Báo nghỉ** (chủ repo 2026-11-03, T-285; đóng `U-116`; chưa có xác nhận lời đến từ chủ quán). Nguyên văn: *"nhân viên
   báo cho chủ quán trước ngày. cần dc chủ quán duyệt, cắt lương."* Các vế chọn trong câu hỏi có sẵn phương án:
   - Nhân viên báo cho **chủ quán**, **trước 3 ngày**. Báo muộn hơn máy **vẫn nhận, ghi là nghỉ đột xuất**.
   - **Không có từ chối**: chủ quán chỉ ghi nhận đã biết.
   - **Không trả lương ngày nghỉ**, không phạt thêm; nghỉ đột xuất **cũng vậy**. Vế này **thay** lời `C30` ngày
     2026-09-25 (*"nghỉ đột xuất không trừ tiền"*, §8.7).
   - Ngày nghỉ đã được ghi nhận thì **máy chặn tick** ô *có đi làm* của người ấy, trừ khi huỷ lần nghỉ trước.

   *Suy ra của phiên, chưa ai xác nhận (F-004):* *"duyệt"* trong nguyên văn đọc là *ghi nhận đã biết*, vì vế *"Không có
   từ chối"*. Nghỉ đột xuất không báo trên máy thì không có bản ghi nào, chủ quán không tick là đủ. Vế *chặn tick* chạm
   chấm công nên cần thiết kế riêng trước lược đồ.

   **Lời thêm** (chủ repo 2026-11-04, CHAT-30, chọn trong câu hỏi có sẵn phương án):
   - *Trước 3 ngày* đếm **theo ngày lịch, giờ Việt Nam**: ngày báo cách ngày nghỉ ít nhất 3 ngày lịch (nghỉ thứ Sáu thì
     báo muộn nhất trong ngày thứ Ba); muộn hơn là nghỉ đột xuất.
   - **Huỷ một lần báo nghỉ:** nhân viên tự huỷ được tới hết ngày trước ngày nghỉ; chủ quán huỷ được bất cứ lúc nào, kể cả
     sau ngày nghỉ.
   - Máy **chặn tick ngay khi nhân viên báo**; nút *đã biết* của chủ quán chỉ ghi lại là chủ đã thấy, không đổi gì khác.
   - **Không ghi hộ:** chỉ nhân viên báo nghỉ cho chính mình; báo miệng thì chủ quán không tick ngày ấy.

### 8.12 Quản lý một ngày — lời 2026-12-10 (bản thử *Quản lý hôm nay*)

**Chủ repo trả lời trong hội thoại 2026-12-10**, về năm chỗ bản thử
`docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html` để ngỏ; lời của chủ repo, chưa có xác nhận lời đến từ
chủ quán. Nguyên văn đặt trong ngoặc kép; phần sau dấu ⇒ là cách viết lại của phiên.

1. **Gửi giờ đến và người làm bấm xác nhận — có làm.** Nguyên văn: *"gửi qua hộp tin của app, gửi lúc nào, chưa xác
   nhận tới mấy giờ thì nhắc lại. có làm."* ⇒ chủ quán gửi giờ đến cho từng người qua **hộp tin của app** (§8.11), người
   làm bấm **xác nhận** trong tin, ai chưa xác nhận thì được nhắc lại. **Lượt hai cùng ngày** (đóng `U-132`), nguyên văn:
   *"tin gửi khi chủ quán nhấn nút gửi, nếu người chưa xác nhận thông báo với chủ quán 1 tiếng 1 lần trên app"* ⇒ máy
   **không tự gửi**: tin đi khi chủ quán bấm *Gửi*. Người chưa xác nhận thì **chủ quán** nhận thông báo trên app **mỗi
   giờ một lần**. *Suy ra, chưa xác nhận* (**F-004**): thông báo dừng khi người ấy xác nhận. **Lượt ba 2026-12-10**
   (chủ repo chọn trong câu hỏi có sẵn phương án, *"Không tự nhắc"*): máy **không** tự nhắc chính người làm chưa xác
   nhận; chủ quán muốn nhắc thì tự bấm *Nhắc lại*. Xác nhận giờ đến **không** thay ô *có đi làm*: chủ quán vẫn tự tick (§8.7).
   **Lượt năm 2026-12-14** (chủ repo chọn trong câu hỏi có sẵn phương án, khi Claude Code mở `QLN-02`): gửi giờ khác cho
   cùng người, cùng ngày làm thì **tin mới thay tin cũ** — mỗi người mỗi ngày chỉ một tin chờ xác nhận; thông báo mỗi giờ
   cho chủ quán **dừng khi người ấy xác nhận hoặc khi ngày làm đã qua** (thay chỗ *suy ra* ở lượt hai). Cơ chế: ADR-160.
2. **Thời tiết — chủ quán tự ghi, không lấy từ dịch vụ ngoài.** Nguyên văn: *"hãy làm task để chủ quan kiểm tra và xác
   nhận. chủ quản sẽ tụ tick vào ô thời tiết ngày mai thế nào và hiện trong mục giao việc ngày mai."* ⇒ máy tạo cho chủ
   quán một **việc kiểm tra thời tiết ngày mai**; chủ quán tự tick thời tiết mai thế nào; điều đã tick **hiện trong mục
   giao việc của ngày mai**. Không thêm phụ thuộc ngoài nào. **Lượt ba 2026-12-10** (chủ repo chọn trong câu hỏi có sẵn
   phương án, *"Giữ 5 ô, ở Cuối buổi"*): năm ô **Nắng · Mưa · Rét · Nồm · Gió to**, tick được nhiều ô cùng lúc, việc ấy
   nằm ở bước **Cuối buổi** — giữ đúng đề xuất của bản thử.
3. **Giờ đông · giờ vắng — máy tự tính.** Nguyên văn: *"tự tính dựa vào tình hình thực tế."* ⇒ máy tính giờ đông, giờ
   vắng từ đơn đã bán thật; chủ quán không tự đặt. *Suy ra, chưa xác nhận:* lấy bao nhiêu tuần và có tách theo thứ trong
   tuần hay không là thiết kế, không phải lời.
4. **Câu nhắc nhanh — chủ quán soạn sẵn; thêm sổ ghi nhanh và nhắc lại cuối buổi.** Nguyên văn: *"chủ quán soạn sẵn hãy
   tạo mục note để chủ quán có thể ghi nhanh nếu dc thì có phần ghi âm và cuối buổi có mục nhắc lại để chủ quán nhớ
   làm."* ⇒ (a) danh sách câu nhắc do **chủ quán soạn**, máy không sinh câu; (b) một **mục ghi nhanh** của chủ quán, có
   **ghi âm nếu làm được** (lời để ngỏ: *"nếu dc"*); (c) **cuối buổi** máy **nhắc lại** các ghi chú ấy để chủ quán nhớ làm.
5. **Tiền công — máy nhắc, chủ quán tự điền số.** *(2026-12-23, §8.6 điểm 13: chủ quán vẫn tự điền; máy có thêm số gợi ý từ giờ làm và mức mỗi giờ.)* Nguyên văn: *"tiền công chỉ cần nhắc chủ quán điền số chủ quán tự điền
   vào cuối buổi có người trả công theo ngày có người trả công theo tháng."* ⇒ máy **không** tự tính tiền công; cuối buổi
   máy **nhắc chủ quán điền số tiền**, chủ quán tự điền. **Mỗi người một nhịp trả: theo ngày hoặc theo tháng.** Lời này
   hẹp câu đơn giá còn mở của `C26` · `C33` (§8.7): không cần đơn giá trên máy. **Lượt ba 2026-12-10** (chủ repo chọn trong câu hỏi
   có sẵn phương án, *"Đúng, thay cả hai"*): *"theo tháng"* ở đây **thay** chữ *"theo tuần"* của `C26` · `C33` — nhịp trả
   chỉ có **theo ngày** hoặc **theo tháng**; và mức 3 *tính lương trên máy* (§8.7) nay đọc là **máy giữ số tiền chủ quán
   điền, không tự tính lương**. **Lượt hai cùng ngày** (đóng `U-133`), nguyên văn:
   *"người trả công theo tháng thì nhắc chủ quán vào thứ 7 hàng tuần"* ⇒ người trả theo ngày được nhắc **mỗi cuối buổi**;
   người trả theo tháng được nhắc **mỗi thứ Bảy**. **Lượt ba 2026-12-10** (chủ repo chọn trong câu hỏi có sẵn phương án, *"Số của
   tuần đó"*): mỗi thứ Bảy chủ quán điền **số tiền công của tuần vừa qua** cho người trả theo tháng. *Suy ra, chưa xác
   nhận* (**F-004**): số của tháng là tổng các tuần đã điền — câu phương án viết *"cuối tháng máy cộng các tuần lại"*, đó
   là lời do Claude soạn; tuần vắt qua hai tháng tính về tháng nào — xem lượt bốn (a).

**Lượt bốn 2026-12-11 — sáu chỗ lane QLN cần lời** (chủ repo chọn trong câu hỏi có sẵn phương án do Claude viết, khi mở
lane `work/backlog_done/backlog-quan-ly-ngay.md` bước QLN-01; lời của chủ repo, chưa có xác nhận lời đến từ chủ quán). Phương án được
chọn đặt trong ngoặc kép; phần sau ⇒ là cách viết lại của phiên.

1. **Tiền công không lấy từ két** — *"Không, chỉ là sổ ghi"* ⇒ số tiền công chủ quán điền là **sổ ghi**, không trừ vào két,
   không vào phép đối chiếu két; khác tạm ứng và thưởng (§8.10 `E46`).
   (a) **Tuần vắt qua hai tháng** — *"Tháng của ngày thứ Bảy"* ⇒ số của một tuần thuộc tháng có ngày thứ Bảy của tuần ấy.
2. **Bố trí trạm chỉ nhắc chữ theo luật** — *"Chỉ nhắc chữ theo luật"* ⇒ máy nhắc luật đã có (§3: người đứng quầy không đi
   giao; lúc vắng cho một người đi giao), **không** gợi ý tên ai, **không** lưu bản xếp trạm.
3. **Không xin tạm ứng trên app** — *"Không, chủ quán tự ghi"* ⇒ người làm xin bằng miệng, chủ quán tự ghi khoản tạm ứng
   như hôm nay; trang không có ô *Xin tạm ứng*.
4. **Ghi âm làm luôn** — *"Làm luôn, giữ tới khi xoá"* ⇒ ghi nhanh có ghi âm ngay trong lane; tệp ghi âm giữ tới khi chủ quán
   đánh dấu xong hoặc ẩn ghi chú. *Suy ra, chưa xác nhận* (**F-004**): *"xoá"* ở đây là ẩn hay đánh dấu xong theo đúng câu
   phương án; tệp có bị xoá hẳn khỏi máy chủ lúc ấy hay chỉ thôi hiện là thiết kế, ghi ở ADR của bước ghi âm.
5. **Nhắc nhanh gửi mọi người làm** — *"Mọi người làm"* ⇒ một câu nhắc nhanh gửi tới **mọi tài khoản người làm đang hoạt
   động**, kể cả người hôm nay nghỉ.
