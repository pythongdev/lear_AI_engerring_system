# Architecture — mặt quản trị của "Bánh cuốn Bà Thanh Cao Bằng"

*T-029 — chốt 2026-08-31. Nguồn: `master_plan/shop-facts.md` (dữ kiện quán) ·
`docs/product/0-ba/ban-hang/` §1, §2, §3 (hành vi đã chốt) · `master_plan/prompt-fullstack.md` §3.4–§3.7, §4
(stack, hình dạng dữ liệu, API, route — đã chốt trước đó) · `docs/decisions.md` ADR-009, ADR-011.*

> **Tài liệu này sở hữu cấu trúc hệ thống, không sở hữu dữ kiện quán.** Giá, giờ bán, số bàn, số
> nồi, thành phần một suất, quy tắc nghiệp vụ đều thuộc `master_plan/shop-facts.md` (ADR-001).
> Chỗ nào cần một con số, tra ở đó — ở đây không có bản chép thứ hai (`work/findings.md` F-001).
>
> **Đây là đặc tả, không phải mã.** Nó nói *cái gì phải đúng* và *ai được ghi cái gì*; nó không
> nói tên hàm, tên file hay thư viện. Stack đã chốt ở `master_plan/prompt-fullstack.md` §3.4.

---

## 1. Một hệ thống, ba mặt

Quán không cần ba sản phẩm. Nó cần **một** miền nghiệp vụ, nhìn từ ba chỗ đứng khác nhau
(`docs/decisions.md` **ADR-011**):

```
                    MỘT MIỀN NGHIỆP VỤ
        (giá · phiên bàn · nổ thành phần · quyền · tiền)
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
      POS                 BẾP                CHỦ QUÁN
     /quầy/           /năm màn trạm/         /quản trị/
        │                   │                   │
   GHI mọi thứ          CHỈ ĐỌC           GHI cấu hình
   đơn · bàn · tiền     việc phải làm      menu · giá · người
   nhu cầu · phục vụ    (không nút bấm)    đọc báo cáo · đối soát
```

Ba mặt, **một** bộ luật. Cùng một quy tắc *"chỉ người đứng quầy được huỷ đơn"* phải chặn được cả
lời gọi từ màn hình chủ quán lẫn lời gọi từ màn hình trạm — nên nó sống ở miền nghiệp vụ, không
sống trong màn hình nào.

### 1.1 Luật ghi — điểm quan trọng nhất của cả tài liệu

> **POS là nơi duy nhất ghi ra tiến độ sản xuất và phục vụ. Màn hình trạm chỉ đọc.**

Chủ quán chốt 2026-08-31 (`shop-facts.md` §5.4, mục *"Không có nút bấm nào ở trạm bếp"*): người
tráng bánh, người gấp bánh, người lấy canh **không bấm gì** để báo xong — *"bỏ qua bước này, POS
sẽ tự cập nhật được bao nhiêu cái cho từng bàn"*. Lý do là ba đôi tay ấy đang bận; thêm một nút là
thêm việc cho đúng người không rảnh.

Hệ quả, và đây là chỗ dễ làm sai nhất:

| | Ai ghi | Ghi cái gì |
|---|---|---|
| Đơn: duyệt, huỷ | **POS** | `shop-facts.md` §6.2, §6.13 |
| Phiên bàn: mở, thêm suất, đóng | **POS** | §6.1 |
| Tiền: đã thu, hoàn, ghi nợ | **POS** | §6.3, §6.4, §6.14 |
| **Đã phục vụ cho bàn nào, bao nhiêu** | **POS** | §5.4 |
| Bàn đã dọn | trạm `don_ban` | §3 — việc này **có** một thao tác, vì nó là bước cuối của bàn, không phải bước giữa của món |
| Việc phải làm | **không ai ghi** — nó *sinh ra* từ đơn đã duyệt (§5.3) | |

✅ **Bản xuất khẩu đã khớp lại, 2026-08-31 (T-031).** `master_plan/prompt-fullstack.md` §3.6 từng
liệt kê một endpoint cho bếp bấm và §3.7 từng thiết kế một nút `Xong` ở màn trạm; cả hai viết
**trước** lời chủ quán ngày 2026-08-31 và đã bị gỡ. §3.6 nay mang chính luật ghi này thành một
khối tự đứng — người đọc **ngoài** repo không grep được, nên luật phải nằm trong file họ cầm, không
phải ở một pointer về đây. Chi tiết mâu thuẫn và giá của nó: `work/findings.md` **F-013** (Fixed).

### 1.2 Cái gì không bao giờ được nằm ở frontend

Sáu thứ, và mỗi thứ có một cách hỏng cụ thể nếu để sai chỗ:

| Ở backend | Để ở frontend thì hỏng thế nào |
|---|---|
| **Tính giá** | khách đặt được món 0đ (`shop-facts.md` §4.6 quy tắc 9) |
| **Gộp phiên bàn** | mỗi lượt gọi một hoá đơn ⇒ **thu thiếu tiền** (§6.1) |
| **Nổ suất thành thành phần** | bếp nhận `Combo ×2` mơ hồ (§5.3) |
| **Quyền huỷ / hoàn / duyệt** | ẩn cái nút đi không phải là chặn (§6.2, §6.4, §6.13) |
| **Chặn ngoài giờ bán / đang tạm dừng** | đổi đồng hồ máy khách là đặt được (§6.8) |
| **Từ chối tổ hợp `Chay` + `Nhiều nhân`** | bếp nhận phiếu mâu thuẫn (§4.6 quy tắc 3) |

Frontend được phép **hiện** kết quả của sáu thứ trên và **ẩn** nút cho gọn mắt; nó không bao giờ
là chỗ quyết định.

---

## 2. Hai trục, không phải một

`docs/decisions.md` **ADR-009**: nhu cầu sản xuất là một trục riêng, đặt cạnh trục đơn hàng chứ
không nằm trong nó.

```
   TRỤC ĐƠN  (khách trả tiền cho cái gì)
   đơn → duyệt → phiên bàn → hoá đơn → đã thu / ghi nợ

              ╲          ╱   gặp nhau đúng MỘT chỗ:
               ╲        ╱    đơn ĐÃ DUYỆT thì nhập nhu cầu,
                ╲      ╱     đơn HUỶ thì rút khỏi nhu cầu
                 ╲    ╱
   TRỤC SẢN XUẤT  ╳  (bếp phải làm cái gì)
                 ╱    ╲
   nhu cầu (cộng ngang mọi bàn) → người gom mẻ → làm xong → bưng ra bàn
```

Vì sao phải hai trục: con số quán thật sự dùng — *"còn phải làm 14 cái bánh"* — **không thuộc đơn
nào cả**. Nó cộng ngang qua mọi đơn đang mở. Trong một mô hình chỉ có đơn, con số ấy không có chỗ
nào để tồn tại.

**Máy không gom, người gom** (chủ quán chốt 2026-08-31, `shop-facts.md` §5.4 — *"máy không làm, để
người làm"*). Hệ thống bày ra tổng nhu cầu; nó **không** tự chia mẻ, **không** xếp nồi, **không**
quyết thứ tự, **không** đề xuất mẻ. Đây là **ranh giới đã chốt** ngang hàng bốn ranh giới ở §6.12
— cho máy chia mẻ là đổi phạm vi, phải xin phép chủ quán.

⇒ Hệ thống **không** cần biết một nồi làm được bao nhiêu. Ba tổ hợp ở `shop-facts.md` §5.4 là kiến
thức của **người đứng bếp**, không phải tham số của một thuật toán. Đừng mã hoá chúng.

---

## 3. Mặt POS — đài điều hành, không phải danh sách đơn

Màn hình chính của quầy **không** phải danh sách đơn. Người đứng quầy cần trả lời *"quán đang thế
nào"* trong một cái liếc, và `shop-facts.md` §5.4 liệt kê sáu thứ phải thấy cùng lúc (đếm được sáu
tính tới 2026-08-31 — đọc lại danh sách ấy, đừng tin con số này).

Bốn khối, cùng một màn:

```
┌─ QUÁN ĐANG THẾ NÀO ──────────── bàn đang ăn · chờ món · chờ thanh toán · trống
├─ CẦN LÀM — BỐN CON SỐ MỖI DÒNG ─ khách đã gọi · đã làm xong (còn ở bếp) ·
│                                  đã bưng ra bàn · còn thiếu — tách theo nhân
│                                  + lượng nhân (§3.4 dưới)
├─ CẦN LÀM (cho bàn nào) ──────── mỗi dòng ở trên tách ngược về từng bàn, cả bốn con số
└─ CẦN CHÚ Ý ─────────────────── đơn chờ duyệt · đơn đang giao · phiên chờ thu
```

Bốn luật của khối này:

1. **Tổng và phân bổ luôn khớp nhau.** Tổng một thành phần = tổng phần chia về từng bàn. Gom không
   được làm mất hay đẻ ra số lượng — đây là invariant, xem §9.
2. **Tách theo đúng thứ khách chọn** (`shop-facts.md` §4.5): trứng theo chín/tái/vàng; bánh theo
   nhân và lượng nhân. Hai cái bánh cùng tên khác lượng nhân là **hai** dòng, không gộp.
3. **Chỉ bàn.** Ba kênh không gắn bàn không đổ vào bảng này (chủ quán chốt 2026-08-31, §6.15).
   Đơn mang đi có màn riêng, §3.2.
4. **Suất "đem về" của khách đang ngồi bàn VẪN nằm ở đây** (§6.15) — nó là suất của bàn đó. Nhưng
   nó phải mang **note "đem về" đọc ra được ngay**; chủ quán nhấn đúng chữ ấy. Đọc nhầm là khách
   mang về một đĩa không gói.

### 3.1 Phiên bàn — chỗ dễ mất tiền nhất

```
Trống ──► Mở ──► Đang phục vụ ──► Chờ thanh toán ──► Đã đóng ──► Cần dọn ──► Trống
                       ▲                  │
                       └──────────────────┘
                    khách gọi thêm: VẪN cùng phiên, cùng hoá đơn
```

- **`Chờ thanh toán` KHÔNG khoá bàn.** Khách gọi thêm lúc quầy đang thu vẫn vào **cùng** phiên,
  **cùng** hoá đơn (`shop-facts.md` §6.1 — lỗi tiền nguy hiểm nhất của luồng tại bàn).
- **Bàn trống cần CẢ HAI**: phiên đã đóng **và** bàn đã dọn (`quality/invariants.md` I-003).
- **Ghép bàn là NỚI một phiên sang bàn TRỐNG, không phải gộp hai hoá đơn** (chủ quán chốt
  2026-08-31, `shop-facts.md` §6.16). Người đứng quầy bấm, trên POS; bàn đang có phiên mở thì
  **không** ghép được. ⇒ Hệ thống **không cần** và **không được** có đường trộn tiền của hai
  hoá đơn đã mở — ca đắt nhất của ghép bàn đã bị đóng bằng quyết định, không phải bằng mã.
- Ràng buộc này phải được **database giữ**, không phải mã ứng dụng giữ — và nó **phải phủ cả
  trạng thái đang thu tiền**, không chỉ trạng thái đang mở: nếu chỉ tính lúc phiên còn mở thì đúng
  lúc quầy bấm thu tiền ràng buộc **nhả ra**, và lượt gọi thêm rơi vào hoá đơn thứ hai. Hình dạng
  kỹ thuật của ràng buộc là việc của **pha 2** (**ADR-035**); phác thảo có sẵn ở
  `master_plan/prompt-fullstack.md` §3.5 chi tiết 4, và pha 2 đọc nó như đề xuất, không như lược
  đồ đã chốt.

### 3.2 Đơn mang đi — màn riêng, ba kênh

`delivery` · `pickup` · `phone_preorder` — mỗi đơn là **một** đơn vị thanh toán độc lập
(`shop-facts.md` §5.2). Màn này cần cho thấy: đơn nào **chờ duyệt** (chỉ `delivery`, `pickup` —
`phone_preorder` do nhân viên nhập nên vào thẳng, §6.2), đơn nào có **giờ hẹn** đang tới gần, và
đơn nào **đang giao** — vì quán tự đi giao nên quầy phải biết ai đang cầm tiền chưa về (§6.7).

Giao xong bấm **đã giao + đã thu tiền cùng một lúc** — không có trạng thái "đã giao mà chưa thu"
trên đường mặc định.

### 3.3 Ba việc chạm tiền, cùng một người chịu trách nhiệm

| Việc | Luật | Bắt buộc ghi lại |
|---|---|---|
| **Duyệt đơn** | đơn khách tự gửi phải duyệt; đơn nhân viên nhập thì không (§6.2) | ai duyệt, lúc nào |
| **Huỷ đơn** | **chỉ người đứng quầy** (§6.13) | ai bấm, lý do |
| **Hoàn tiền** | không có luật cứng — quầy quyết từng ca, **kể cả trả lại bằng gì** (§6.4) | hoàn bao nhiêu · cho đơn nào · ai bấm · lý do gì · **trả lại bằng gì** |

Ba việc này đi qua **đúng một cửa: máy POS ở quầy**, nên mọi thao tác chạm tiền đều truy được về
một người khi đối soát cuối ngày (§6.10).

### 3.4 Khối CẦN LÀM — bốn con số, không phải ba

*Viết lại 2026-09-07 (P1-09), đóng con bug `work/findings.md` **F-024**: bản trước của §3 dừng ở
**ba** con số trong khi §11 của chính file này đã tuyên bố phương án ba con số hết đúng từ
2026-09-01. Nguồn: `master_plan/shop-facts.md` §5.4, §7.2 (S-4, S-5) và nền nghiệp vụ
`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4 (BA-12).*

Mỗi dòng của khối *CẦN LÀM* — một thành phần (bánh cuốn · trứng theo loại · giò · nước chấm), tách
theo nhân và lượng nhân đúng khoá gom ở `docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4.6 — mang
**bốn** con số:

| Con số | Nghĩa | Ai/cái gì làm nó đổi |
|---|---|---|
| **Khách đã gọi** | tổng thành phần nổ ra từ các dòng đơn **đã duyệt** | hệ thống suy ra khi đơn sang `Đã xác nhận` |
| **Đã làm xong, còn ở bếp** | bếp làm ra rồi nhưng chưa bưng ra bàn | quầy bấm, theo **mẻ** |
| **Đã bưng ra bàn** | đã tới tay khách | quầy bấm, theo **bàn** (chỗ suy ra — xem dưới) |
| **Còn thiếu** | khách đã gọi − đã bưng ra bàn | hệ thống tính, không ai bấm riêng |

Con số thứ tư (**đã làm xong, còn ở bếp**) chốt ngày 2026-09-01, trả lời **S-4**
(`master_plan/shop-facts.md` §5.4): bánh gấp xong **có** nằm chờ trước khi ra bàn — chờ đủ đĩa ·
chờ người rảnh tay bưng · chờ món khác của cùng bàn. Thiếu con số này thì khoảng nằm chờ ấy vô hình
với quầy, và bếp bị giục làm lại một cái bánh đang chờ đủ đĩa.

**Đã làm xong, còn ở bếp nhảy theo bậc mẻ, không nhảy từng đơn vị.** Một lần quầy bấm *"đã làm
xong"* đẩy nhiều việc — có khi của nhiều bàn — sang cùng lúc: **mẻ là đơn vị bấm, bàn vẫn là đơn vị
đếm** (U-017, `shop-facts.md` §5.4). Mỗi lần bấm ấy phải chia được về từng bàn ngay
(`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4.4).

**Hai chữ "còn" khác nhau — chỗ dễ gộp nhầm nhất của cả khối:**

- **Còn thiếu** = khách đã gọi − đã bưng ra bàn. Con số của **người bưng**: thứ khách vẫn chưa
  nhận, gồm cả phần bếp chưa làm lẫn phần đã làm xong nhưng còn nằm ở bếp.
- **Nhu cầu** (bếp còn phải làm) = còn thiếu − đã làm xong, còn ở bếp. Con số của **bếp**: chỉ phần
  bếp thật sự chưa động tới.

Hai con số lệch nhau **đúng bằng** *đã làm xong, còn ở bếp*. Gộp chúng làm một là quay lại phương
án ba con số cũ (`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4.2).

**Đơn vị bấm của "đã bưng ra bàn" — `S-5` có lời 2026-10-09:** POS nhập **số cái của từng thứ, cho
một bàn**, rồi bấm (`master_plan/shop-facts.md` §5.4). Phương án *theo bàn, không theo mẻ* ở bảng
trên đứng nguyên; lời mới thêm vế *theo số cái*.

**Đơn bị huỷ sau khi bếp đã làm xong phần của nó** (chủ quán chốt 2026-09-06, đóng `U-033`, nguyên
văn *"tính vào bàn khác, pos sẽ cập nhật bánh này đem ra cho bàn nào"*): phần đã làm xong **không**
biến mất khỏi khối này — nó được tính cho **một bàn khác đang chờ đúng thứ đó**, quầy chọn bàn nhận
và cập nhật trên POS, máy không tự gán. *Còn thiếu* của bàn nhận giảm đúng phần vừa nhận; phần đã
huỷ không còn tính vào *còn thiếu* của bàn cũ. Chỉ áp dụng khi có bàn khác đang chờ đúng thứ đã
làm — ca không bàn nào chờ chưa có luật.

---

## 4. Quyền gắn CHỖ ĐỨNG, không gắn chức vụ — và vì sao một chức vụ ghi cố định không đủ

Đây là chỗ đặc tả này khác rõ nhất với một hệ thống phân quyền thông thường.

`shop-facts.md` §6.13: chủ quán **đang đứng quầy** thì tự bấm huỷ; chủ quán **không** đứng quầy thì
**nhờ người đứng quầy bấm**. Chức vụ không mở thêm cửa nào.

```
Người      : chủ quán            Người      : nhân viên A
Chức vụ    : owner               Chức vụ    : nhân viên
Đang đứng  : (không ở quầy)      Đang đứng  : quầy
Huỷ được?  : KHÔNG               Huỷ được?  : ĐƯỢC
```

⇒ **Một chức vụ ghi cố định trên hồ sơ một người không diễn được luật này.** Chức vụ trả lời
*người này là ai*; luật hỏi *người này đang đứng đâu, lúc này*. Hai câu khác nhau, và câu thứ
hai đổi nhiều lần trong một buổi sáng.

Hệ thống vì thế cần một khái niệm nữa: **ai đang trực trạm nào, tính tới lúc này**. Ba điều nó
phải làm được:

1. **Một người đang trực `quay`** ⇒ được duyệt, huỷ, thu tiền, hoàn tiền, ghi nợ.
2. **Chủ quán vào đứng quầy** ⇒ có quyền của trạm `quay`, **và vẫn giữ** quyền quản trị (§3, §1.3
   của `docs/product/0-ba/ban-hang/`) — hai vai cộng vào nhau, không thay thế nhau.
3. **Mỗi lần huỷ / hoàn / ghi nợ ghi lại người đang trực lúc đó**, không ghi chức vụ — để đối soát
   truy được về một người thật.

Bảng nhân viên trong `master_plan/prompt-fullstack.md` §3.5 chưa có khái niệm này; đó là một chỗ
thiếu đã biết, xem §8.

**Năm trạm, bốn vai người** (`shop-facts.md` §3): `quay` · `trang_banh` · `gap_banh` là ba trạm
riêng; `canh` + `don_ban` **chung một người**. Hệ thống không được giả định năm người.

---

## 5. Mặt BẾP — năm màn hình chỉ đọc

Mỗi trạm một màn. Việc sinh ra từ đơn **đã duyệt**, nổ theo thành phần (`shop-facts.md` §5.3), và
**không** trạm nào có nút báo xong (§1.1).

| Trạm | Màn hình cho thấy |
|---|---|
| `trang_banh` | bánh cuốn và trứng còn phải làm, tách theo loại trứng + nhân/lượng nhân, kèm bàn |
| `gap_banh` | bánh, trứng, giò cần gấp/xếp/cắt — thành phần **không nhận nhân** thì không kèm mô tả nhân |
| `canh` | nước chấm theo **đơn**, mọi đơn đều có (§6.6); đơn mang đi thì **gói riêng** |
| `don_ban` | bàn đã đóng phiên, chờ dọn — **màn duy nhất ở bếp có một thao tác**: bấm đã dọn |
| `quay` | xem §3 |

Ba luật hiển thị đã chốt ở `master_plan/prompt-fullstack.md` §3.7 và vẫn đúng: chữ to đọc được từ
xa · cũ nhất lên đầu · màu theo thời gian chờ. Nút `Xong` thì đã bị gỡ khỏi đó ngày 2026-08-31
(T-031); §3.7 nay nói thẳng ba màn trạm là **chỉ đọc** và thẻ tự biến mất khi POS ghi đã phục vụ
(§1.1, F-013 Fixed).

**Realtime không được là đường duy nhất** (`prompt-fullstack.md` §4 ràng buộc 9): màn trạm vẫn phải
tự lấy lại dữ liệu theo chu kỳ. Mất kết nối mà màn hình đứng im là bếp làm thiếu mà không ai biết.

**Câu trên nay có nhà, và nhà ấy nói đủ hơn một câu:**
[`05-realtime-va-du-phong.md`](05-realtime-va-du-phong.md) — hai đường xuống trạm và luật giữa
chúng (§1), **bốn ràng buộc kiến trúc** kèm dấu hiệu đo được phải xem lại (§2), và cách hệ thống
biết *quán đang mất kết nối* (§3). P1-08, 2026-09-08.

---

## 6. Mặt CHỦ QUÁN — cấu hình, tiền, báo cáo

### 6.1 Menu và giá — sửa THÀNH PHẦN, không sửa giá suất

`shop-facts.md` §4.6 quy tắc 1: **giá một suất = tổng giá các thành phần**. Nên màn quản trị giá
phải cho sửa **giá thành phần** và bảng phụ thu; giá **mỗi** dòng menu là **kết quả tính ra**,
không phải một ô nhập tay. *Không đếm số dòng menu ở đây* — nó đi từ bốn lên sáu ngày 2026-09-08
(`shop-facts.md` §4.9) và sẽ còn đổi; đọc §4.3 lúc cần con số (`work/findings.md` **F-018**).

Cho nhập tay giá suất là mở đường cho hai bảng giá lệch nhau — đúng họ lỗi `work/findings.md`
F-001, lần này nằm trong dữ liệu chứ không nằm trong tài liệu.

⇒ Màn đổi giá nên cho thấy **đổi một thành phần thì từng dòng menu thành bao nhiêu**, trước khi
lưu — **từng dòng đang có ở §4.3**, không phải một số dòng cố định nào.

**Đơn cũ không đổi giá.** Tên món và giá được chụp lại vào chi tiết đơn lúc đặt
(`prompt-fullstack.md` §4 ràng buộc 2, `docs/product/0-ba/ban-hang/03-lat-cat.md` §3.3). Không chụp thì một lần tăng giá
làm sai mọi đơn cũ **và** mọi báo cáo đã in.

### 6.2 Tạm dừng nhận đơn

Nút này **thắng giờ mở cửa** (`shop-facts.md` §6.8) — dùng khi hết nguyên liệu giữa buổi. Thứ tự
chấm: đang tạm dừng ⇒ chặn; không tạm dừng ⇒ mới xét tới giờ bán.

### 6.3 Báo cáo doanh thu — cộng từ HAI nguồn

`shop-facts.md` §6.9: một khoản tiền gắn với **đúng một** đơn vị tính tiền — hoặc một phiên bàn,
hoặc một đơn lẻ, không bao giờ cả hai. ⇒ **Báo cáo phải cộng từ cả hai nguồn**; bỏ sót một nguồn
là báo cáo thiếu tiền. Ràng buộc này được database giữ (`prompt-fullstack.md` §3.5 chi tiết 6).

Hai chỗ dễ đếm sai:
- **Suất "đem về" của khách ngồi bàn** thuộc nguồn **phiên bàn**, không thuộc nguồn đơn lẻ (§6.15).
- **Một khoản nợ không phải tiền đã thu** (§6.14) — xem §7.

### 6.4 Đối soát cuối ngày — ngưỡng lệch là 0đ

`shop-facts.md` §6.10 gọi đây là **cổng chất lượng mạnh nhất của cả dự án, mạnh hơn mọi bài kiểm
thử**: mỗi tối đối chiếu doanh thu hệ thống với **sổ giấy** và **tiền trong két**; **lệch 1 đồng
cũng phải tìm ra lý do**.

Màn đối soát phải bày đủ để **tìm ra lý do**, không chỉ bày con số lệch. Chủ quán chốt 2026-08-31
(trả lời U-012, `shop-facts.md` §6.14): **doanh thu tính vào ngày GHI NỢ, không phải ngày thu được
tiền** — bữa ăn bán ngày nào thì doanh thu ngày ấy. Hệ quả là **nợ làm két lệch ở hai ngày khác
nhau, ngược chiều nhau**, và bảng đối soát phải bày cả hai:

```
tiền thực nhận trong ngày  ( mặt + chuyển khoản, đếm được trong két )
  =  doanh thu trong ngày          hoá đơn đóng hôm nay, kể cả hoá đơn ghi nợ
  −  nợ ghi trong ngày             đã tính doanh thu, CHƯA có tiền  ⇒ két thiếu
  +  nợ cũ thu được hôm nay        có tiền, doanh thu đã tính hôm TRƯỚC ⇒ két thừa
  +  trả trước nhận trong ngày     có tiền, doanh thu CHƯA tính (tính ngày giao/lấy) ⇒ két thừa
  −  trả trước thành doanh thu     phần đã trả trước của hoá đơn đóng hôm nay ⇒ két thiếu
  −  trả lại trả trước trong ngày  đơn đã trả trước bị huỷ/bớt TRƯỚC khi đóng ⇒ tiền rời quán
  −  hoàn tiền trong ngày          từng khoản có vết: ai, lý do, TRẢ LẠI BẰNG GÌ (§6.4)
  −  chi từ két trong ngày         điện, nước, wifi, xăng xe, tạm ứng, thưởng, trả nợ mối lấy khỏi két ⇒ két thiếu
```

**Dòng *chi từ két* là tiền RA không phải hoàn tiền** (thêm 2026-10-01, T-125, `docs/decisions.md`
**ADR-074**). Chủ quán chốt khoản chi ngoài tiền hàng và lương, tạm ứng và thưởng lấy **từ két bán
hàng**, **trong ngày, trước lúc đếm két** (`shop-facts.md` §8.7 · §8.10). Mỗi khoản có người ghi
(luật 2 dưới đây); khoản chi chỉ vào dòng này khi **loại** của nó mang nguồn két và không phải mua nợ;
trả nợ mối từ két vào dòng này ở ngày trả (`I-055`, 2026-12-28). Khoản ấy thuộc
dòng của **ngày người ghi khai** cho khoản, không phải ngày tiền rời két (chủ quán chốt 2026-10-09,
đóng `U-072`, `docs/product/99-unknowns.md`). Phần tiền mặt của dòng này là hạng tử *chi từ két* của
`quality/invariants.md` **I-021**.

**Ba dòng trả trước là chiều ngược của hai dòng nợ** (thêm 2026-09-28, T-112, `docs/decisions.md`
**ADR-059**, đóng `work/findings.md` **F-037**). Chủ quán chốt 2026-09-06 (`shop-facts.md` §6.26):
doanh thu của khoản trả trước tính vào **ngày giao/lấy hàng**, không phải ngày nhận tiền. Nợ là
doanh thu có trước tiền; trả trước là tiền có trước doanh thu — nên nó cũng lệch ở **hai** ngày,
ngược chiều, và cũng cần một dòng ở **mỗi** ngày. Ba điều giữ cho ba dòng ấy đúng:

- **Không có điều kiện ngày**, giống hai dòng nợ. Nhận và đóng cùng ngày thì khoản ấy hiện ở cả
  dòng *nhận* lẫn dòng *thành doanh thu* và tự triệt tiêu. Công thức vì thế không dựa vào giới hạn
  *đặt trước tối đa một ngày* — giới hạn ấy chỉ bó khoảng tiền nằm chờ.
- **Dòng *thành doanh thu* là phần ĐÃ dùng cho hoá đơn**, không phải số đã nhận: đơn bớt món trước
  khi đóng thì phần dư đi dòng *trả lại*.
- **Dòng *trả lại* đứng riêng, không gộp vào dòng hoàn tiền.** Nó vẫn là một lần hoàn theo nghĩa
  **vết** — POS quyết từng ca, ghi đủ ai · lý do · trả lại bằng gì (§6.4). Nhưng khoản ấy chưa từng
  là doanh thu của ngày nào, nên nó **không** trừ doanh thu ngày trả lại — *suy ra*, không phải lời
  chủ quán nói thẳng; lý do ở **ADR-059** điểm 5. Đơn **đã đóng** rồi mới hoàn thì là một lần hoàn
  thường, đi dòng cuối.

**Phần chuyển khoản so với tin nhắn báo có theo LÚC TIỀN TỚI, không theo mốc tính tiền.** Hai mốc
ấy chỉ khác nhau ở khoản trả trước, và tin nhắn báo có tới đúng hôm nhận tiền.

**Dòng hoàn tiền phải tách theo PHƯƠNG THỨC TRẢ LẠI, không gộp một con số.** Chủ quán chốt
2026-09-08 (`shop-facts.md` §6.4) rằng trả lại bằng **tiền mặt** hay **chuyển khoản lại** là do POS
quyết từng ca — kể cả cho một khoản đã thu bằng phương thức kia. Một lần hoàn **chéo** như thế làm
lệch **cả hai** phép đối chiếu cùng lúc và ngược chiều nhau, vì phần tiền mặt và phần chuyển khoản
đối soát bằng hai nguồn khác nhau (§6.10). Phép trừ tiền két vì thế mang hai hạng tử riêng cho ca
ấy: `quality/invariants.md` **I-021**, `docs/decisions.md` **ADR-046**.

Ba luật của màn này:

1. **Dòng "nợ cũ thu được hôm nay" và dòng "trả trước nhận trong ngày" không bao giờ được cộng vào
   doanh thu hôm nay.** Cộng dòng nợ vào là **tính doanh thu hai lần** cho cùng một bữa ăn; cộng
   dòng trả trước vào là tính doanh thu **trước** một bữa ăn còn có thể không xảy ra (khách huỷ) —
   cả hai nặng hơn quên thu, vì chúng làm báo cáo trông đẹp hơn sự thật.
2. **Mỗi dòng trừ/cộng phải mở ra được thành danh sách từng khoản**, mỗi khoản có người đứng tên.
   Một con số tổng không giúp ai tìm ra lý do lúc lệch.
3. **Không có nút "đóng ca dù lệch".** Lệch mà vẫn đóng được thì luật ngưỡng 0đ chỉ là một câu chữ.

Khoản nợ có mục riêng ở cả ba tầng — xem §12.

---

## 7. Tiền — bốn đường, mỗi đường một vết

| Đường | Khi nào | Ai xác nhận |
|---|---|---|
| **Thu lúc trao hàng** — đường mặc định | ăn tại bàn: quầy, lúc đóng phiên · tới lấy: quầy · giao tận nơi: **tại chỗ khách** | người trao hàng bấm (§6.3) |
| **Trả trước** — tuỳ chọn, **chỉ đơn mang đi** | khách chọn lúc đặt | **POS xác nhận lúc nhận được tiền** (chủ quán chốt 2026-08-31, §6.3) |
| **Hoàn tiền** | quầy quyết từng ca, không có luật cứng | người đứng quầy, **bắt buộc để lại vết** (§6.4) |
| **Ghi nợ** | khách không trả được (§6.14) | POS, **bắt buộc ghi ai nợ + nợ bao nhiêu** |

Hai điều hệ thống **không** làm (`docs/product/0-ba/ban-hang/01-actors-pham-vi.md` §1.4):

- **Không tự biết tiền đã về tài khoản.** VietQR ở đây là mã **tĩnh** (§1), không sinh riêng cho
  từng hoá đơn ⇒ người ở quầy nhìn báo có rồi bấm. Đừng thiết kế như thể có webhook.
- **Không quyết định thay quầy việc hoàn tiền** — nó chỉ ghi lại quyết định đó.

**Ghi nợ phá tính ẩn danh của phiên bàn.** Bình thường phiên bàn ẩn danh theo số bàn (§2); ca ghi
nợ bắt buộc có tên hoặc cách gọi lại được. Đó là cái giá chủ quán đã chấp nhận (§6.14).

---

## 8. Những chỗ hình dạng dữ liệu hiện có chưa với tới

`master_plan/prompt-fullstack.md` §3.5 chốt **16 bảng, 4 nhóm**, và nó vẫn là nền đúng. Nhưng nó
được viết **trước** một loạt quyết định của chủ quán — 2026-08-30 và 2026-08-31 lúc đầu, rồi thêm
2026-09-01, 2026-09-04 và 2026-09-06 — nên có những thứ tài liệu này nêu ra mà nó chưa có chỗ để
cất. **Số dòng của bảng không phải một ranh giới đã chốt**, nó là phép đếm của người viết tài liệu
tại ngày đo (`work/findings.md` **F-003** · **F-018**); đếm ở bảng, đừng đếm ở tiêu đề:

| Thiếu cái gì | Vì luật nào | Không có thì hỏng thế nào |
|---|---|---|
| **Vết hoàn tiền** — bao nhiêu · đơn nào · ai bấm · lý do · **trả lại bằng gì** | §6.4 | đối soát thấy két lệch, không ai truy được |
| **Khoản nợ** — ai nợ · bao nhiêu · phiên nào | §6.14 | đóng phiên xong khoản nợ vô chủ — hình dạng đề xuất ở **§12.3**; chỗ cất thật ở [`docs/product/2-db/04-luoc-do-duong-tien.md`](../2-db/04-luoc-do-duong-tien.md) (`P2-06`, 2026-09-28) |
| **Vết thao tác chạm tiền / chạm trạng thái đơn** | §6.10 · `docs/product/0-ba/ban-hang/01-actors-pham-vi.md` §1.4 | *"lệch 1 đồng phải tìm ra lý do"* không thực hiện được |
| **Ai đang trực trạm nào, lúc này** | §6.13 (quyền gắn chỗ đứng) | quyền huỷ phải gán theo **chức vụ ghi cố định**, tức sai luật — §4 |
| **Note "đem về"** trên một suất của phiên bàn | §6.15 | khách mang về một đĩa không gói |
| **Đã phục vụ bao nhiêu cho từng bàn** | §5.4 | bảng quầy không hiện được *"còn thiếu gì"* |
| **Mẻ, và con số *"đã làm xong, còn ở bếp"*** — một lần bấm ứng với một mẻ, chia được về từng bàn; phần đã làm xong của đơn huỷ đổi chủ sang bàn khác | §5.4 (chủ quán chốt 2026-09-01 và 2026-09-06) | bếp bị giục làm lại cái bánh **đang nằm chờ đủ đĩa**, và cái đĩa của một đơn vừa huỷ không còn chỗ nào ghi nó đã đi đâu |
| **Lượt bán nhập bù từ sổ giấy** — ngày quán bán thật, tách khỏi lúc gõ vào máy; ai nhập bù; một ngày còn bao nhiêu lượt chưa nhập | §6.11 (chủ quán chốt 2026-09-04) · `docs/decisions.md` **ADR-037** | doanh thu hôm mất điện rơi vào ngày gõ, và ngưỡng lệch **0đ** báo động giả mọi lần quán phải ghi tay |
| **Mức liên hệ tối thiểu của đơn mang đi** — địa chỉ giao · giờ khách cần hàng · cách trao hàng của đơn hotline; nền 16 bảng chỉ đòi số điện thoại | §6.5 · `quality/invariants.md` **I-022** (thêm 2026-09-28, T-110) | đơn giao tận nơi không có địa chỉ đi tới tận lúc người đi giao cầm hàng ra khỏi quán — `work/findings.md` **F-038** |
| **Khoản trả trước** — lúc quán **nhận tiền** tách khỏi mốc tính tiền của đơn; phần nào đã thành doanh thu của hoá đơn nào; phần nào đã trả lại | §6.4 · §6.26 · `docs/decisions.md` **ADR-040** · **ADR-059** (thêm 2026-09-28, T-112) | két thừa đúng bằng khoản trả trước hôm nhận tiền và thiếu đúng bằng nó hôm giao, mà bảng đối soát không có danh sách nào gọi tên — ngưỡng **0đ** đỏ vì một lý do ai cũng biết — `work/findings.md` **F-037** |
| **Mã QR của bàn — đổi được, giữ mã đã thay, lượt gọi ghi mã đã mang** — nền 16 bảng chỉ có một mã ngẫu nhiên cho mỗi bàn, không đường đổi, không lịch sử | §2 · §6 quy tắc 2 · `quality/invariants.md` **I-023** (thêm 2026-09-28, T-113) | mã lộ một lần là hỏng vĩnh viễn: người từng ngồi bàn 5 gọi món vào hoá đơn bàn 5 từ bất cứ đâu, và không lượt gọi nào nói nó đã đi vào bằng mã nào — `work/findings.md` **F-042** |
| **Dấu lần gửi của mỗi đơn và mỗi lượt gọi** — đọc ra được đơn nào sinh từ lần gửi nào; nền 16 bảng không có gì phân biệt một lần gửi lại với một lần gửi mới | §2 · §5.1 · §6 quy tắc 2 · `quality/invariants.md` **I-024** (thêm 2026-09-28, T-115) | mạng chập chờn hay một lần bấm đúp lúc đông thành **hai** đơn: đơn mang đi thu hai lần, lượt gọi trùng tính gấp đôi vào hoá đơn bàn, và hai kênh của người quán nhập đi thẳng xuống bếp không qua duyệt — `work/findings.md` **F-043** |
| **Khoảng ngừng nhận đơn — mỗi lần tạm dừng, và mỗi lần ba kênh khách tự bấm ngừng vì quán đang mù** — bắt đầu lúc nào, kết thúc lúc nào, ai bật, ai bấm mở lại; nền 16 bảng không có chỗ nào cất một khoảng như thế | §6.8 · §6.11 · `quality/invariants.md` **I-008** · [`05-realtime-va-du-phong.md`](05-realtime-va-du-phong.md) §3 luật 4 (thêm 2026-10-01, T-132) | một lần web ngừng nhận đơn mười lăm phút không để lại gì là một khoản doanh thu không ai từng biết là đã mất; và phép đối chiếu *đơn tạo trong lúc tạm dừng* · *đơn ba kênh khách tự bấm tạo trong lúc quán mù* của `I-008` không có khoảng nào để đọc — `work/findings.md` **F-050** |

Đây là **danh sách chỗ thiếu đã biết tính tới 2026-10-01**, không phải lời hứa là đã đủ. Gặp chỗ
tiếp theo thì thêm vào đây, đừng tự thiết kế quanh nó — **và thêm một dòng yêu cầu tương ứng vào**
[`04-yeu-cau-du-lieu.md`](04-yeu-cau-du-lieu.md) **§1 trong cùng thay đổi**: hai danh sách ấy khớp
một-đối-một, và đó là phép chấm duy nhất giữ chúng khỏi trôi khỏi nhau.

**Dòng cuối vào bảng ngày 2026-10-01, ở T-132** — pha 1 đã đòi vết của mỗi lần *quán đang mù*
([`05-realtime-va-du-phong.md`](05-realtime-va-du-phong.md) §3 luật 4, 2026-09-08) nhưng giao dòng yêu
cầu cho *"P1-07 hoặc pha 2"*, và không bước nào viết nó (`work/findings.md` **F-050**); chủ repo chọn
thêm cặp dòng ở pha 1 rồi dựng chỗ cất ở pha 2 (2026-10-01). Khoảng *tạm dừng nhận đơn* đi cùng dòng
vì nó thiếu đúng cùng một thứ. **Dòng trước nó vào bảng ngày 2026-09-28, ở T-115** — *một lần gửi một đơn* chưa từng có mệnh đề cho
tới `I-024` (`work/findings.md` **F-043**). **Dòng trước nữa vào cùng ngày, ở T-113** — mã QR của bàn
chưa từng có mệnh đề cho tới `I-023` (`work/findings.md` **F-042**). **Trước nữa, cùng ngày, ở T-112** — lời chốt 2026-09-06 (**ADR-040**) đã nói cần
một dòng đối soát nhưng giao nó cho *"bước sau"*, và không bước nào nhận (`work/findings.md`
**F-037**). **Dòng trước nữa vào cùng ngày, ở T-110** — luật đã chốt từ 2026-08-30 nhưng chưa từng
thành mệnh đề (`work/findings.md` **F-038**), nên không bước nào đọc bảng này với nó trong tay.
**Hai dòng trước nó vào bảng ngày 2026-09-07, ở bước P1-07.** Cả hai là lời chốt của chủ quán **sau**
ngày đo cũ (2026-08-31), nên bảng không thể có chúng lúc viết; không ai quay lại thêm dòng cho tới
lúc P1-07 đọc lại toàn bộ danh sách. Đó là cái giá của một danh sách tự khai ngày đo mà không có
cổng nào nhắc đọc lại.

**Điều tài liệu này cố ý KHÔNG làm:** không đặt tên bảng, không đặt tên cột, không vẽ khoá ngoại.
Chốt lược đồ là việc của **pha 2 · DB** — không phải của tài liệu này, và cũng không phải của pha 1
(`docs/decisions.md` **ADR-035**, 2026-09-04, bước **P1-01**). Câu cũ ở chỗ này giao việc ấy cho
*"tầng System Design"*, tức pha 1; đó là một trong ba chỗ nói lệch nhau mà `work/findings.md`
**F-023** ghi. Pha 1 viết **yêu cầu** hình dạng dữ liệu bằng ngôn ngữ nghiệp vụ — *phải ghi lại
được X* / *phải không thể xảy ra Y* — ở bước **P1-07**, **xong 2026-09-07**, và những câu ấy nay ở
[`04-yeu-cau-du-lieu.md`](04-yeu-cau-du-lieu.md); pha 2 tự đối chiếu đề xuất 16 bảng với bảng chỗ
thiếu ở trên và với danh sách yêu cầu ấy. Điều kiện mà câu cũ đặt ra — §3.4 của
`docs/product/0-ba/ban-hang/03-lat-cat.md` (BA-12) phải viết xong trục sản xuất bằng ngôn ngữ
nghiệp vụ — **đã đủ từ 2026-09-04**.

---

## 9. Invariant mà mặt admin phải giữ

Bốn invariant đã có ở `quality/invariants.md` (I-001–I-004) áp thẳng vào mặt admin: một bàn một
phiên chưa thanh toán · tính tiền theo phiên · bàn trống cần đóng phiên **và** dọn · đơn đã duyệt
sinh đủ việc, đơn chưa duyệt sinh không việc nào.

Trục sản xuất cần thêm ít nhất hai, và chúng thuộc **BA-12** chứ không thuộc task này — viết
invariant trước khi lát cắt nghiệp vụ định nghĩa hành vi là viết kết luận trước khi phân tích:

- Tổng nhu cầu một thành phần luôn **bằng** tổng phần chia về từng bàn.
- Số đã phục vụ của một bàn không bao giờ **vượt** số bàn đó đã gọi.

---

## 10. Ngoài phạm vi mặt admin

Không phải "chưa làm" — là **đã quyết định không làm**:

- **Bốn ranh giới ở `shop-facts.md` §6.12**: kênh bán thứ sáu · đơn tối thiểu và bậc phí ship ·
  số tài khoản cứng trong sản phẩm · món ngoài bảng giá. Thêm bất kỳ thứ nào là đổi phạm vi,
  quyền chủ quán.
- **Máy tự chia mẻ, tự xếp nồi, tự xếp thứ tự làm** — chủ quán chốt 2026-08-31: *"máy không làm,
  để người làm"* (§2).
- **Nút bấm báo xong ở ba trạm bếp** — chủ quán bỏ đi, 2026-08-31 (§1.1).
- **Hệ thống là chỗ dựa duy nhất để bán hàng.** Mất điện hay mất mạng thì quán chuyển sang **sổ
  giấy** và **không dừng bán** (`shop-facts.md` §6.11). Mặt admin phải chịu được việc một buổi
  sáng bị nhập bù sau.

**Một dòng đã RA khỏi mục này ngày 2026-09-02**, và mảng đó nay có **mục riêng: §14**.
*Nguyên liệu, tồn kho, chấm công, kế toán* từng đứng ở đây như một quyết định không làm; chủ quán
chốt **ngược lại** 2026-09-01, xác nhận lại 2026-09-02. Dòng ấy bị **xoá**, không phải chuyển chỗ —
mục này chỉ giữ những gì **vẫn** là *đã quyết định không làm*, và toàn bộ mảng quản trị đọc ở §14.

---

## 11. Câu chưa ai trả lời — đừng để mã tự quyết

**Cập nhật 2026-09-01 — S-4 đã có lời giải, và nó đổi số cột của §3.** Chủ quán trả lời: bánh gấp
xong **có nằm chờ** (chờ đủ đĩa · chờ người rảnh tay bưng · chờ món khác của cùng bàn), và **người
đứng quầy bấm** nút *"đã làm xong"* — `master_plan/shop-facts.md` §5.4, §7.1.

| Chỗ từng chưa chắc | Nay | Hệ quả cho tài liệu này |
|---|---|---|
| **S-4** — *"đã làm xong, còn ở bếp"* có phải một con số riêng | **có**, chủ quán 2026-09-01 | §3 — bảng quầy có **BỐN** con số, không phải ba |

⇒ **Phương án "ba con số" ở §3 hết đúng và phải viết lại.** Câu *"bảng quầy không biết khoảng chờ
giữa làm xong và ra bàn"* nay sai: nó **biết**, vì quầy bấm. Nút ấy nằm ở **quầy**, không ở bếp —
lời chốt U-009 (không có nút nào ở trạm bếp) vẫn nguyên vẹn, hai luật không mâu thuẫn.

⚠️ **Chưa viết được ngay khi tài liệu này ghi dòng trên** — `docs/product/99-unknowns.md`
**U-017** lúc ấy còn mở: quầy bấm theo **từng cái**, theo **cả mẻ**, hay theo **cả bàn**?

*Cập nhật 2026-09-01 (T-037): **U-017 đã có lời giải — bấm theo MẺ*** (chủ quán chốt,
`master_plan/shop-facts.md` §5.4). §3 nay viết được đủ: **bốn** con số, và con số thứ tư nhảy
**theo bậc mẻ**, không nhảy từng đơn vị. Mẻ là đơn vị **bấm**, bàn vẫn là đơn vị **đếm** (§5.3).
T-037 chỉ gỡ dòng chặn này, không viết hộ đặc tả.*

**§3 đã viết lại 2026-09-07 (P1-09) — bốn con số nay đứng trong §3.4, kèm phân biệt *còn thiếu* /
*nhu cầu*.** Câu giao việc cho `T-036` (đã *Done* từ 2026-09-01 mà không giao) là con bug ghi ở
`work/findings.md` **F-024**, nay *Fixed*.

**Danh sách câu hỏi nghiệp vụ đang mở** (`docs/product/99-unknowns.md`): cuối ngày 2026-09-01 nó
**rỗng trở lại** — U-014, U-015, U-016 (mốc đổi menu/giá), U-017 và U-018 đều đã đóng trong ngày.
Đọc ở owner, đừng tin con số trong câu này.

**Ba câu đã đóng ngày 2026-08-31**, đọc lại nếu thấy tài liệu nào còn ghi chúng là đang mở:

| Câu | Lời chốt | Ghi ở |
|---|---|---|
| U-006 | ghép bàn ⇒ **một phiên, một hoá đơn**; một phiên gắn nhiều bàn | `shop-facts.md` §6.16 |
| U-013 | **người đứng quầy bấm trên POS**; **chỉ ghép được khi bàn kia còn trống** ⇒ không bao giờ gộp hai hoá đơn | `shop-facts.md` §6.16 |
| U-012 | **POS ghi nhận** lúc trả nợ; doanh thu tính **ngày ghi nợ** | `shop-facts.md` §6.14 |

Chưa có lời giải thì phần liên quan viết theo **phương án hẹp nhất** và nói thẳng là đang treo.
Không tự chọn phương án rộng rồi ghi như đã chốt (`CLAUDE.md` §3.5).

---

## 12. Nợ — một phần riêng, có mục ở cả ba tầng

*Chủ repo yêu cầu 2026-08-31, sau khi chủ quán chốt **cho nợ** (`shop-facts.md` §6.14,
`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.1.6). Quyết định vì sao tách riêng: `docs/decisions.md` **ADR-012**.*

**Nợ không phải một cột trên phiên bàn.** Nếu chỉ thêm hai ô *"ai nợ / bao nhiêu"* vào lúc đóng
phiên thì khoản nợ chết ngay tại đó: không ai tra được hôm nay còn những ai nợ, không ai thu lại
được, và đối soát (§6.4) mãi mãi lệch. Khoản nợ có **vòng đời riêng** — sinh ra lúc đóng phiên,
sống qua nhiều ngày, kết thúc lúc người ta trả — trong khi phiên bàn thì đóng xong là hết. Hai
vòng đời khác nhau ⇒ hai phần khác nhau, đúng lý do §2 tách hai trục.

Nợ chạm **bốn** thứ đã chốt ở trên, nên nó không được thiết kế tách khỏi chúng: luật ghi (§1.1 —
POS ghi), quyền gắn chỗ đứng (§4), bốn đường tiền (§7), đối soát ngưỡng 0đ (§6.4).

### 12.1 Mặt FE — ba chỗ nợ hiện ra, và một chỗ nó không được hiện

| Mặt | Nợ hiện ra thế nào |
|---|---|
| **POS — lúc đóng phiên** | Đóng phiên mà tiền thu **ít hơn** tổng hoá đơn ⇒ hiện ô bắt buộc **ai nợ** + **nợ bao nhiêu**. Thiếu một trong hai thì **không đóng được phiên** (§9, I-005). Đây là chỗ duy nhất khoản nợ được sinh ra. |
| **POS — màn *Nợ* riêng** | Danh sách khoản nợ **chưa thu**: ai · bao nhiêu · từ phiên nào · ngày nào. Có thao tác **thu nợ**. Đây là màn mới, không nhét vào màn phiên bàn — phiên đã đóng rồi. |
| **Chủ quán — báo cáo và đối soát** | §6.3 cộng hai nguồn thì nay có thêm một dòng: **nợ ghi trong ngày** và **nợ thu được trong ngày**. §6.4 dùng đúng hai con số ấy để giải thích chỗ két lệch. |
| **Bếp** | **Không hiện gì.** Năm màn trạm là màn chỉ đọc về *việc phải làm* (§5); nợ là chuyện tiền, không phải chuyện bếp. |

**Ghi nợ là chỗ duy nhất phiên bàn phải hỏi danh tính.** Bình thường khách ăn tại bàn ẩn danh theo
số bàn (§2 `docs/product/0-ba/ban-hang/02-kenh-ban.md`); ô *"ai nợ"* phá điều đó, và nó **chỉ** được hỏi ở đúng ca này —
không được biến thành ô "tên khách" hiện ra ở mọi phiên.

### 12.2 Mặt BE — bốn luật, và ai được bấm

1. **Đóng phiên thiếu tiền ⇒ bắt buộc có chủ nợ và số tiền.** Ràng buộc này nằm ở BE, không nằm ở
   FE: FE ẩn nút chỉ là tiện tay, BE mới là chỗ chặn (§1.2).
2. **Nợ không phải tiền đã thu.** Số tiền nợ **không** được cộng vào tổng tiền mặt / chuyển khoản
   của ngày. Công thức §7 giữ nguyên: két thiếu đúng bằng tổng nợ ghi trong ngày.
3. **Mọi thao tác chạm nợ để lại vết** — ghi nợ, thu nợ, sửa số — kèm **người đang trực `quay`
   lúc đó**, không kèm chức vụ (§4). Nợ là việc chạm tiền thứ tư, cùng họ với duyệt · huỷ · hoàn
   (§3.3).
4. **Chỉ POS ghi** (§1.1). Không có đường nào khác tạo hay xoá một khoản nợ.

**Bốn đường BE phải mở ra cho phần nợ** — nói bằng năng lực, không bằng chữ ký. Chữ ký thật là
việc của **pha 3** (**ADR-035**), và tới hôm nay chưa ai chốt nó:

1. **Đóng phiên khi thu thiếu** phải nhận được — và **bắt buộc** nhận được — *ai nợ* và *nợ bao
   nhiêu* trong **cùng một** thao tác đóng phiên, không phải một thao tác thứ hai gọi sau.
2. **Đọc được danh sách nợ chưa thu**, đủ cho màn Nợ ở POS (§12.1).
3. **Thu một khoản nợ** là một đường riêng, và nó ghi vết kèm **người đang trực `quay` lúc đó**
   (luật 3 ở trên, §4).
4. **Đọc được nợ theo ngày** — *nợ ghi trong ngày* và *nợ thu trong ngày* tách nhau — vì §6.3 và
   §6.4 cần đúng hai con số ấy, không cần một con số gộp.

### 12.3 Mặt DB — cất cái gì, và ràng buộc nào phải do database giữ

> **Đã được pha 2 thay thế — 2026-09-28, `P2-06`.** Chỗ cất thật của khoản nợ, lần thu nợ và phần
> còn lại của đường tiền nay ở
> [`docs/product/2-db/04-luoc-do-duong-tien.md`](../2-db/04-luoc-do-duong-tien.md) (ý định, ánh xạ
> sang sáu thứ và ba ràng buộc dưới đây) và file migration nó trỏ tới (tên · kiểu · ràng buộc —
> **ADR-053** luật 2). Mục này giữ nguyên như **đề xuất lịch sử**; đọc chỗ cất ở file kia, đừng đọc
> ở đây.

§8 liệt kê **Khoản nợ** là một trong những chỗ mô hình 16 bảng chưa với tới. Đây là hình dạng nhỏ
nhất đủ dùng, treo vào `table_sessions` đã có:

| Phải cất | Vì luật nào |
|---|---|
| Khoản nợ thuộc **đúng một** phiên bàn | §6.14 — nợ vô chủ thì đối soát không truy được |
| **Ai nợ** — tên hoặc cách gọi lại được | §6.14; đây là chỗ duy nhất phiên bàn bỏ ẩn danh |
| **Số tiền nợ** | §6.14 |
| **Lúc ghi nợ**: thời điểm + người đang trực `quay` | §4, §6.10 |
| **Lúc thu nợ**: thời điểm + người đang trực `quay` + phương thức (tiền mặt / VietQR) | §7 — thu nợ cũng là một đường tiền, phải có vết |
| Trạng thái: **chưa thu / đã thu** | màn *Nợ* ở POS lọc theo nó |

Ba ràng buộc để **database** giữ, không để mã ứng dụng giữ — cùng lý do `open_key` ở
`prompt-fullstack.md` §3.5 chi tiết 4:

- Một phiên bàn có **nhiều nhất một** khoản nợ chưa thu (`UNIQUE` trên khoá sinh theo trạng thái).
- Số tiền nợ **> 0**.
- Khoản nợ **không** được ghi vào bảng thanh toán như một khoản đã thu — `payments` giữ nguyên
  `CHECK` một-nguồn của nó (§3.5 chi tiết 6). **Việc thu nợ** thì mới sinh một dòng thanh toán.

**Cất cả hai mốc thời gian là bắt buộc, không còn là phòng xa.** Chủ quán chốt 2026-08-31
(U-012): doanh thu tính vào **ngày ghi nợ**. ⇒ Báo cáo doanh thu đọc mốc **ghi nợ**; đối soát tiền
mặt đọc mốc **thu nợ** (§6.4 cần cả hai dòng). Hai mốc phục vụ hai câu hỏi khác nhau, nên bỏ mốc
nào cũng làm hỏng một trong hai.

⚠️ **Mục 12.3 này cố ý vượt ranh giới §8 đặt ra** (*"không đặt tên bảng, không đặt tên cột"*), vì
chủ repo yêu cầu thẳng một mục DB cho phần nợ. Nó là **đề xuất gửi sang pha 2**, không phải lược
đồ đã chốt: tên bảng và tên cột do pha 2 đặt, và pha 2 được quyền đổi hình dạng miễn giữ đủ sáu
thứ phải cất và ba ràng buộc ở trên.

### 12.4 U-012 đã đóng — và phương án hẹp hoá ra đúng

**Chủ quán chốt cả hai vế còn lại ngày 2026-08-31** (`shop-facts.md` §6.14):

| Vế | Lời chốt |
|---|---|
| Ai ghi nhận lúc người nợ quay lại trả | **POS** |
| Doanh thu tính ngày nào | **ngày GHI NỢ**, không phải ngày thu được tiền |

Vế thứ nhất **trùng** với phương án hẹp §12.2 đã chọn (người đang trực `quay` bấm) — nên không
phải sửa gì, và dòng cảnh báo *"đây là suy ra, không phải lời chủ quán"* nay gỡ được: nó đã thành
lời chủ quán. Ghi lại việc này vì nó là **bằng chứng cho luật chọn hẹp**: chọn hẹp thì lúc có lời
giải hoặc là đúng sẵn, hoặc là sửa một chỗ; chọn rộng thì sửa cả một nhánh.

Vế thứ hai **đổi hình dạng của đối soát**, không đổi mục này: doanh thu tính ngày ghi nợ nghĩa là
két lệch ở **hai** ngày ngược chiều nhau — công thức đầy đủ ở §6.4. Một lần trả nợ **không bao giờ
được ghi thành một khoản bán mới**; ghi vậy là tính doanh thu hai lần cho cùng một bữa ăn.

**Không còn gì treo ở mục nợ.**

---

## 13. Đọc gì tiếp

| Muốn biết | Đọc |
|---|---|
| Dữ kiện quán — giá, giờ, bàn, nồi, quy tắc | `master_plan/shop-facts.md` |
| Hành vi nghiệp vụ đã chốt | `docs/product/` |
| Stack, 16 bảng, API, route | `master_plan/prompt-fullstack.md` §3.4–§3.7 |
| Vì sao hai trục | `docs/decisions.md` ADR-009 |
| Vì sao ba mặt một miền, và vì sao chỉ POS ghi | `docs/decisions.md` ADR-011 |
| Vì sao nợ là một phần riêng, không phải một cột | `docs/decisions.md` ADR-012 · **§12** |
| Trục sản xuất bằng ngôn ngữ nghiệp vụ | [`03-lat-cat.md`](../0-ba/ban-hang/03-lat-cat.md) §3.4 — BA-12, **xong 2026-09-04** |
| **Yêu cầu hình dạng dữ liệu** — mỗi chỗ thiếu ở §8 một câu *phải ghi lại được X* / *phải không thể xảy ra Y* | [`04-yeu-cau-du-lieu.md`](04-yeu-cau-du-lieu.md) — P1-07 |
| **Realtime, đường kéo dự phòng, bốn ràng buộc kiến trúc** kèm dấu hiệu đo được | [`05-realtime-va-du-phong.md`](05-realtime-va-du-phong.md) — P1-08 |
| **Mảng quản trị (admin)** — nguyên liệu, con người, tài chính | **§14** · `docs/product/0-ba/admin/01-ranh-gioi.md` §1.6 · `master_plan/shop-facts.md` §8 |
| Bản tư vấn ngoài, **không phải sự thật** | `work/proposals/admin.admiadmin/admin1.md` |

---

## 14. Mảng QUẢN TRỊ (admin) — nguyên liệu · con người · tài chính

⚠️ **"Mảng admin" ở mục này KHÁC "mặt admin" ở §9 và §10.** Tiêu đề của cả tài liệu — *mặt quản
trị* — nói về **toàn bộ** hệ thống nhìn từ ba chỗ đứng (§1); đó là nghĩa của chữ *admin* ở §9 và
§10. Chữ **mảng admin** ở mục này hẹp hơn hẳn: đúng **ba mảng nghiệp vụ** nguyên liệu · con người ·
tài chính, theo cách `work/backlog_done/admin-questions.md` gọi tên chúng. Đọc nhầm hai chữ này là đọc nhầm phạm
vi của cả mục.

**Mục này là chỗ duy nhất của tài liệu này nói về ba mảng đó.** §1–§13 mô tả kiến trúc của mảng
**bán hàng** — ba mặt, hai trục, phiên bàn, tiền, nợ. Mục này là mảng **chạy quán**. Hai mảng đứng
riêng vì chúng đổi vì hai lý do khác nhau; ai viết mảng này thì viết vào đây, không chèn vào mục
của mảng kia.

### 14.1 Ranh giới — ba mảng nằm TRONG phạm vi

**Chủ quán chốt 2026-09-01, xác nhận lại 2026-09-02:** nguyên liệu · con người · tài chính vào
phạm vi. Trước đó §10 xếp *"nguyên liệu, tồn kho, chấm công, kế toán"* vào **đã quyết định không
làm**; dòng ấy đã bị xoá. Hành vi nghiệp vụ tương ứng ở `docs/product/0-ba/admin/01-ranh-gioi.md` §1.6; dữ kiện quán ở
`master_plan/shop-facts.md` §8.

### 14.2 Hôm nay mục này CHƯA có thiết kế nào

Mở ranh giới **không** sinh ra kiến trúc. Tính tới 2026-09-02, tài liệu này chưa có cho ba mảng ấy:

- không mặt nào trong §1 (*Một hệ thống, ba mặt*) được giao thêm việc — POS, BẾP và CHỦ QUÁN vẫn
  đúng những màn đã tả;
- không trục thứ ba nào ở §2 — hai trục *đơn* và *nhu cầu sản xuất* vẫn là tất cả;
- không hình dạng dữ liệu nào; §8 (*Những chỗ hình dạng dữ liệu hiện có chưa với tới*) giữ nguyên
  danh sách của nó, không cộng thêm chỗ thiếu nào vì lời chốt này.

⚠️ **Đừng đọc mục này thành lời cho phép thiết kế.** *Được phép làm* là câu của mục này; *làm ngay
bây giờ* là câu của `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7 (BA-09). Ai dựng bảng, dựng màn hay chọn tầng cho ba mảng
này trước khi §7 chốt là đang tự quyết phạm vi MVP.

### 14.3 Chỗ mảng admin CHẠM vào mảng bán hàng — bốn chỗ đã biết

Tách mục không có nghĩa hai mảng không dính nhau. Bốn chỗ dưới đây là nơi chúng gặp nhau, và cả
bốn **chưa có luật**:

| Chỗ chạm | Vì sao nó là chỗ chạm |
|---|---|
| Hết nguyên liệu → **tạm dừng nhận đơn** | nút tạm dừng đã có ở §6.2; ai bấm và bấm theo cái gì thì chưa |
| **Ai đang trực trạm nào** → quyền huỷ đơn / hoàn tiền | §4 nói quyền gắn **chỗ đứng**, mà không dữ liệu nào ghi ai đang đứng đâu (§8 chỗ thiếu). ✅ **Chỗ chạm này CÓ LUẬT từ 2026-09-20** — chủ quán chốt mỗi lần đổi người **ở quầy** là một mốc có giờ (`master_plan/shop-facts.md` **§8.8**, câu `C36` về owner qua `work/backlog_done/backlog_AD.md` **ADM-21**). Luật quyền của §4 **không đổi một chữ**; cái đổi là nó hết rỗng. Xem **§14.5** |
| **Sổ chi** → báo cáo lãi lỗ | §6.3 mới cộng doanh thu; chi phí chưa có ở đâu |
| **Quỹ tiền mặt** → đối soát cuối ngày | §6.4 chốt ngưỡng lệch 0đ; tiền đầu buổi và tiền nộp về chưa nằm trong phép tính đó |

Bốn chỗ này là lý do mảng admin **không** thể thiết kế tách rời mảng bán hàng, dù nó được viết ở
mục riêng. Mục riêng là để **đọc** không lẫn, không phải để **thiết kế** không nhìn nhau.

### 14.4 Mức sâu đã chốt của hai trong ba mảng — nguyên liệu và con người

**Ranh giới nói *được phép*; mức sâu nói *sâu tới đâu*.** Hai câu khác nhau, và §14.1 chỉ trả lời
câu thứ nhất. Tính tới **2026-09-20**, hai trong ba mảng đã có câu thứ hai:

| Mảng | Mức sâu chủ quán chốt | Dữ kiện đầy đủ ở |
|---|---|---|
| **Nguyên liệu** | *sổ ghi tay điện tử* — người nhập con số, máy giữ và cộng lại, máy **không** tự trừ theo công thức (chốt 2026-09-01, xác nhận lại 2026-09-04) | `master_plan/shop-facts.md` **§8.4** |
| **Con người** | **cả ba mức**: *ai đang trực trạm nào* · *chấm công* · *tính lương trên máy* (chốt 2026-09-01, xác nhận lại **2026-09-20**) | `master_plan/shop-facts.md` **§8.7** |
| **Tài chính** | **chưa có lời** — đừng suy ra hộ | — |

Hai hàng đầu **trỏ**, không chép: đọc lời chốt ở owner, không đọc ở đây (`work/findings.md`
**F-001**). Hành vi nghiệp vụ tương ứng ở `docs/product/0-ba/admin/01-ranh-gioi.md` §1.6.

**Mức sâu vẫn KHÔNG phải thiết kế — §14.2 đứng nguyên.** Lời *cả ba mức* nói quán muốn máy làm tới
đâu; nó **không** giao thêm việc cho mặt nào ở §1, **không** mở trục thứ ba ở §2, và **không** chốt
một hình dạng dữ liệu nào. Chỗ cất là pha 2, màn hình là pha 4 (`docs/decisions.md` **ADR-035**).

**Điều mức sâu của mảng con người ĐỔI ở tài liệu này là ĐỘ NẶNG của một chỗ thiếu đã biết, không
phải danh sách chỗ thiếu.** §8 đã đo rằng không chỗ nào ghi *ai đang đứng trạm nào*, và §4 đã chốt
quyền gắn **chỗ đứng chứ không gắn chức vụ**. Lời *cả ba mức* xác nhận rằng chỗ hở ấy **phải** được
lấp chứ không thể bỏ qua — nhưng lấp bằng hình dạng nào thì vẫn là câu của pha sau. Câu `C36`, thứ
mục này ngày 2026-09-20 còn ghi là *chưa về owner*, **đã về owner cùng ngày** qua `ADM-21`: đọc
**§14.5** ngay dưới.

### 14.5 Luật ghi *ai đang đứng quầy* — chỗ chạm thứ hai của §14.3 hết rỗng

**Chủ quán chốt 2026-09-20** (câu `C36`; hỏi qua `work/backlog_done/backlog_AD.md` **ADM-53**, về owner qua
**ADM-21**). Dữ kiện đầy đủ — nguyên văn lời đáp, phạm vi của nó, và ba vế nó **không** nói — ở
`master_plan/shop-facts.md` **§8.8**. Mục này **trỏ**, không chép (`work/findings.md` **F-001**);
hành vi nghiệp vụ tương ứng ở `docs/product/0-ba/admin/01-ranh-gioi.md` §1.6.

**Điều lời chốt này đổi ở tài liệu này, và chỉ điều ấy:**

| Mục | Trước 2026-09-20 | Sau |
|---|---|---|
| **§4** — quyền gắn chỗ đứng | luật đúng, nhưng không dữ kiện nào nói ai đang đứng đâu | luật **không đổi một chữ**; nó nay đứng trên một lời chốt thật, **cho trạm quầy** |
| **§14.3**, hàng giữa | chỗ chạm **chưa có luật** | chỗ chạm **có luật** cho trạm quầy |
| **§8**, hàng *Ai đang trực trạm nào* | ❌ **không mất hàng nào** | vẫn thiếu: lời chốt là **luật ghi**, chỗ cất vẫn là pha 2 (**ADR-035**). *(Cập nhật 2026-10-01, `P2A-09`)*: chỗ cất trực **quầy** đã dựng ở `P2-08` ([`06-luoc-do-nguoi-va-vet.md`](../2-db/06-luoc-do-nguoi-va-vet.md) §1); trực các trạm khác chưa |

**Vì sao một lời chỉ nói về quầy lại đủ cho luật quyền.** `docs/decisions.md` **ADR-016** chốt POS
ở quầy là **cửa ghi duy nhất**, và `shop-facts.md` §6.13 gắn quyền huỷ / hoàn tiền vào chỗ đứng ấy.
Ba việc §4 đòi — trực trạm đọc được theo thời điểm, chủ quán đứng quầy thì hai vai cộng vào nhau,
mỗi lần huỷ / hoàn / ghi nợ ghi lại **người đang trực** — đều hỏi về trạm `quay`. Đó là lý do một
lời đáp hẹp lại lấp được đúng chỗ hở rộng nhất.

**Ba vế được cập nhật theo lời chủ quán 2026-09-25:**

- **Bốn trạm ngoài quầy không ghi mốc đổi giờ** — chủ quán chốt 2026-09-25,
  U-055, `shop-facts.md` §8.8. Tổng quan lấy số người thực tế đang làm ở quán
  (chủ quán xác nhận 2026-09-27, §8.6), do POS khai và cập nhật (đóng U-060 2026-09-28)
  ([99-unknowns.md](../99-unknowns.md)).
- **POS khai mốc đổi người ở quầy** — chủ quán chốt 2026-09-25, U-056.
- **Vế *ai bấm* của hai cửa ghi ngoài quầy** — U-057 đã được chủ quán làm rõ,
  ghi nhận 2026-09-27: **POS khai tên người thao tác; người giao thực hiện
  thao tác** (`shop-facts.md` §8.8). Phân biệt người khai tên với người bấm
  trong vết I-012; không lấy tên POS thay cho người giao hoặc chủ quán đang
  thao tác. Luồng §6.7 và quyền chủ quán ở §6.17 giữ nguyên.

**`YC-15` không đổi.** [`04-yeu-cau-du-lieu.md`](04-yeu-cau-du-lieu.md) §4 viết từ **P1-07**
(2026-09-07) rằng trực trạm phải đọc được **theo thời điểm**; lời `C36` **xác nhận** câu ấy bằng
một lời chốt của chủ quán, không thêm một yêu cầu nào. Bảng §8 và §1 của file ấy vì thế vẫn khớp
một-đối-một.
