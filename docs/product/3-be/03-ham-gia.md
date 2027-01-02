<a id="top"></a>
# Hàm tính giá — một hàm, ba đường gọi, một cửa tạo lượt gọi

Pha 3 · bước `P3-06` · viết 2026-10-06 (Claude Code). Vì sao thiết kế thế này và cái bị loại:
`docs/decisions.md` **ADR-086**.

**File này sở hữu:** cách backend **đọc** luật giá — hàm nào tính, đọc bảng nào, kiểm theo thứ tự nào,
ai gọi nó — và bảng ca test của hàm ấy; cùng danh sách chỗ trống của lát.

**File này KHÔNG sở hữu:**
- **giá, phụ thu, thành phần, danh sách món, luật cấu tạo giá** — `master_plan/shop-facts.md` §4.2–§4.9.
  Không một con giá nào của quán nằm ở đây hay trong `be/` (**F-001**);
- **tầng bảo vệ** của `I-009` · `I-010` · `I-011` · `I-013` —
  [`../1-system-design/03-bao-ve-invariant.md`](../1-system-design/03-bao-ve-invariant.md);
- **chỗ cất** menu và ảnh chụp — migration, ý định ở [`../2-db/03-luoc-do-menu-gia.md`](../2-db/03-luoc-do-menu-gia.md);
- **đường gọi, chữ ký, mã lỗi** — [`openapi.yaml`](openapi.yaml); **lớp quyền của cửa** —
  [`02-vai-va-quyen.md`](02-vai-va-quyen.md).

---

## 1. Một hàm

`gia.Tinh` ở `be/internal/gia/` là **chỗ duy nhất** cộng giá. Nó nhận các dòng *món · số suất · mã lựa
chọn* — **không** một trường giá nào — đọc menu **trong giao dịch của người gọi**, và trả mỗi dòng:
tên món, đơn giá, thành tiền, ảnh chụp thành phần và tuỳ chọn đã tính.

**Đọc tại một mốc** (2026-10-13, thi công phần giá của `T-174` theo **ADR-099** điểm 3):
`gia.Tinh(ctx, tx, lines)` dùng `now()` của giao dịch; truyền thêm một mốc `time.Time` thì đọc menu
ở mốc ấy. Đây vẫn là cùng một hàm kiểm tổ hợp và cộng giá. Với mỗi dòng trong bảy bảng menu,
`be/internal/gia/sql/doc_mon.sql` bỏ dòng có `created_at` sau mốc; nếu có vết sửa sau mốc thì dùng `before_image`
của vết sớm nhất (xếp theo `revised_at`, rồi `id`), nếu không thì dùng dòng hiện tại. Tên, thành phần,
giá gốc, phụ thu, nhóm, điều kiện nhóm và lựa chọn đều đọc ở cùng mốc. Món ngừng bán sau mốc vẫn
được tính ở mốc; món chưa được tạo thì trả `menu_item_not_found`. Cửa nhập bù `hoadon/nhap_bu` truyền
`sold_at` ([08-vet-va-nhap-bu.md](08-vet-va-nhap-bu.md) §5).

Công thức là luật 1 và luật 5 của `shop-facts.md` §4.6, đọc trên dữ liệu: đơn giá = tổng *số lượng ×
giá gốc* của các thành phần của suất, cộng *số phần nhận nhân* × tổng phụ thu của các lựa chọn đã chọn.
Số phần nhận nhân đọc ra từ thành phần (`takes_filling`), không cất ở đâu — nên hệ số ×1 · ×4 · ×5 của
§4.4 là kết quả, không phải dữ liệu.

**Kiểm theo đúng thứ tự**, từng dòng theo thứ tự gửi, lời từ chối đầu tiên thắng, `field` chỉ về
`lines[i].<trường>`:

| # | Điều kiện | Mã | Nguồn |
|:--:|---|---|---|
| 1 | không dòng nào | `invalid_request` (`lines`) | `01-hop-dong-api.md` §3 |
| 2 | số suất < 1 | `invalid_request` (`quantity`) | — |
| 3 | món không tồn tại | `menu_item_not_found` | — |
| 4 | món đã ngừng bán tại mốc tính giá | `menu_item_discontinued` | `I-009` tầng 3 · **ADR-056** |
| 5 | một mã lựa chọn không tồn tại | `menu_option_not_found` | — |
| 5a | một lựa chọn đã ẩn tại mốc tính giá (thêm 2026-10-19, `T-210`) | `menu_option_hidden` (409) | §8.9 *QUẢN LÝ TOPPING* · **ADR-122** |
| 6 | tổ hợp sai (dưới) | `option_combination_invalid` | `I-010` · §4.6 luật 3 · 7 |

**Tổ hợp đúng** khi: không mã nào lặp; mỗi lựa chọn thuộc một nhóm mà món **mang**; mỗi nhóm **có
mặt** có **đúng một** lựa chọn; nhóm **không có mặt** không có lựa chọn nào. Nhóm có mặt khi món mang
nó **và** nó không có điều kiện, hoặc ít nhất một lựa chọn trong tập điều kiện của nó được chọn
(`option_group_prerequisite` — *Lượng nhân chỉ có khi nhân ≠ Chay* là hai dòng, đọc theo tập).

**Từ chối, không sửa hộ, không tự điền.** Cửa không bao giờ thêm, bỏ hay đổi một lựa chọn để yêu cầu
thành hợp lệ (`I-010`) — kể cả mặc định *Thịt · Thường* của luật 8: dòng thiếu nhân bị từ chối. Mặc
định là **dữ liệu** từ 2026-10-11 (cờ `menu_option.is_default`, **ADR-094**, đóng **F-059**) và chỉ để
màn gọi món **chọn sẵn** — khách thấy, đổi được, rồi gửi đủ mã lựa chọn. `Tinh` không đọc cờ ấy.

### 1.1 Combo — cùng hàm, thêm bốn bước (T-195, **ADR-117** điểm 4)

Một dòng vào là **món** hoặc **combo**: mã combo, số combo và các **suất** — mỗi suất *món · số suất · mã lựa chọn*
(mỗi suất chọn nhân riêng, `master_plan/shop-facts.md` §8.9 lượt tám). Sau bước 1–2, dòng combo kiểm theo thứ tự: hình
(không mã món, không mã lựa chọn ở dòng, có ít nhất một suất, mỗi suất ≥ 1); combo không có tại mốc
`menu_combo_not_found`; combo đã ẩn tại mốc `menu_combo_hidden`; suất mang món không thuộc combo, hoặc tổng suất một món
khác số phần × số combo, `combo_portions_mismatch`; rồi **mỗi suất** qua bước 3–6 của món ấy — `field` là
`lines[i].portions[j].<trường>`.

Giá: dòng combo mang **giá combo tại mốc** (con số chủ quán đặt, `I-032` — không cộng giá món); mỗi suất mang đơn giá =
tổng **mức chủ quán đặt cho lựa chọn ấy theo món ấy của combo** (bảng `menu_combo_item_option_surcharge`; cặp chưa đặt
là 0đ, lời đóng `U-096`), cộng **mỗi suất một lần** — không đếm phần nhận nhân. Combo, món của nó và mức đọc **tại cùng
mốc** với menu (`be/internal/gia/sql/doc_combo.sql`), nên nhập bù ăn giá ngày bán. Thành tiền của dòng combo = giá combo
× số combo + thành tiền các suất. Mệnh đề: `I-034`.


| Đường | Là gì | Ghi gì |
|---|---|---|
| `POST /price-quotes` | **tính thử** — khách, quầy, ai cũng gọi được; trường giá gửi kèm bị bỏ (`I-013`) | không |
| `GET /menu` | món đang bán, nhóm tuỳ chọn (mỗi lựa chọn mang cờ **mặc định** để chọn sẵn — **ADR-094**), và **giá của mọi tổ hợp hợp lệ** — mỗi giá tính bằng `tinhMon`, đúng hàm kiểm tổ hợp và cộng giá mà `gia.Tinh` gọi cho từng dòng món, trên dữ liệu đọc một lượt cho cả menu: năm câu dù menu có bao nhiêu món (2027-01-01, Claude, T-610). FE nhận kết quả, không nhận công thức (`01-hop-dong-api.md` §5). Thêm **combo đang bán** (chưa ẩn, mọi món còn bán): giá combo, món kèm số phần, nhóm và mức từng lựa chọn — không kê giá mọi tổ hợp của combo vì số tổ hợp nhân theo số suất; con số cuối lấy từ tính thử (**ADR-117** điểm 5). Menu mang danh mục để màn khách nhóm món; giá không đổi (2026-11-04, theo phiếu Claude, T-237) | không |
| cửa `don/tao_luot_goi` | **ghi một lượt gọi** — gọi `gia.Tinh` trong giao dịch của cửa **trước** mọi câu ghi đơn và dòng đơn, rồi chép đúng kết quả vào dòng đơn và ảnh chụp | `sales_order` · `order_line` · `order_line_component` · `order_line_option` |

Vì cả ba gọi cùng một hàm, con số khách thấy ở tính thử và con số quầy ghi vào đơn chỉ khác được khi
menu đổi giữa hai lần gọi — và khi ấy con số trên đơn là con số đúng **tại mốc lượt gọi của nó**
(`I-009`: mốc khoá là từng lượt gọi; một phiên vắt qua lần đổi giá mang hai mức giá là đúng).

**Cửa tạo lượt gọi là MỘT cho cả năm kênh** (**ADR-086** điểm 2). `P3-06` dựng phần **giá**; `P3-07` thêm mở phiên, đường gọi đặt hộ và khách QR,
trạng thái đầu theo kênh, lớp `quay_hoac_khach`, gửi lại cùng dấu. Phần kênh tại bàn và thứ tự giao dịch
ở [luồng tại bàn](04-luong-tai-ban.md); kênh ngoài bàn đã thêm vào **chính cửa này** ở `P3-08`, xem [luồng mang đi](05-luong-mang-di.md).

## 3. Bảng ca test — đọc lúc chạy, không gõ lại

Test của ba đường gọi đọc ca giá từ `shop-facts.md` §4.8 **lúc chạy**:

```sh
perl db/seed/seed.pl --price-cases-tsv   # số ca · dòng menu · số suất · nhóm=lựa chọn|… · giá hoặc REJECT
```

Cùng bộ đọc với `--price-cases` của `P2-10` (dữ liệu mồi tính lại §4.8 bằng SQL), nên hai pha đọc một
bảng bằng một chương trình. Test nạp menu thật bằng `perl db/seed/seed.pl`, rồi chạy **mọi** ca qua tính
thử, qua menu **và** qua cửa ghi đơn; ca bị từ chối phải bị từ chối ở cả ba, bốn bảng đơn đứng nguyên.
Ca của test sửa menu dùng menu **giả** riêng (`test-…`), không chạm menu thật mà các ca §4.8 đọc.

| Test | Chứng minh |
|---|---|
| `be/internal/gia/gia_test.go` | §4.8 qua tính thử và qua menu; giá gửi lên bị bỏ; năm hình tổ hợp sai; món ngừng bán; yêu cầu sai hình; cờ mặc định trên menu đúng luật 8 đọc lúc chạy (`perl db/seed/seed.pl --defaults-tsv`), tổ hợp chọn sẵn có giá trên menu và qua tính thử |
| `be/internal/don/don_test.go` | §4.8 qua cửa ghi đơn = con số tính thử; quyền của quầy; một dòng sai ⇒ cả lượt gọi bị từ chối; sửa menu sau khi đặt ⇒ đơn cũ đứng nguyên, lượt gọi mới cùng phiên ăn giá mới; món ngừng bán bị cửa từ chối |
| `be/internal/don/gia_tai_moc_test.go` | `TestI009_GiaTaiMocDungVetSomNhat`: hai lần sửa dùng bản trước sớm nhất, đơn mới dùng giá mới, ngừng bán sau mốc và món chưa tạo; `TestI009_GiaMacDinhDungMocGiaoDich`: mặc định giữ `now()` của giao dịch dù menu được sửa giữa giao dịch |
| `be/internal/gia/combo_test.go` | combo: giá theo từng suất, mức mỗi suất một lần, chưa đặt mức 0đ, giá gửi kèm bị bỏ; mười một lời từ chối đúng thứ tự; đọc tại mốc trước lần sửa giá và mức; menu bày combo đang bán kèm mức, bỏ combo có món ngừng bán |
| `be/internal/gia/menu_nhieu_mon_test.go` | số câu đọc menu không tăng khi thêm món và combo; mọi giá trên menu bằng con số tính thử của đúng tổ hợp ấy; `BenchmarkMenu40Mon25Combo` đo tốc độ (T-610) |
| `be/internal/menu/menu_test.go` | bốn cửa của chủ quán: chỉ chủ quán, bắt buộc lý do, mỗi lần sửa một vết mang người và lý do, không đường gọi nào nhận giá suất |

## 4. Chỗ trống có tên

| Chỗ trống | Hôm nay | Ai gỡ |
|---|---|---|
| **Mặc định *Thịt · Thường*** (§4.6 luật 8) | **đã cất** 2026-10-11 (`T-169`, **ADR-094**); `GET /menu` trả cờ, màn gọi món chọn sẵn; dòng thiếu nhân vẫn bị từ chối. Chủ quán đổi mặc định: chưa có cửa — sửa owner rồi dựng lại dữ liệu mồi | cửa đổi mặc định — khi chủ quán cần |
| **Đường gọi HTTP, mở phiên, khách QR** | đã dựng ở `P3-07` | [luồng tại bàn](04-luong-tai-ban.md) |
| **Ba kênh không gắn bàn**, bốn hình liên hệ (`I-022`) | đã có đường web và hotline ở `P3-08` | [luồng mang đi](05-luong-mang-di.md) |
| **Giờ bán · tạm dừng · quán mù** (`I-008`) trước khi tạo lượt gọi | đã xét cả năm kênh ở `P3-08`; cửa đọc `shop_blind_spell`, cách máy phát hiện và cửa ghi khoảng mù thuộc `P3-12` | [luồng mang đi](05-luong-mang-di.md) · `P3-12` |
| **Dấu lần gửi trùng** (`I-024`) | đã xử lý tại bàn ở `P3-07`; ràng buộc trùng dấu là `internal` vì cửa chạy lại | [luồng tại bàn](04-luong-tai-ban.md) |
| **Lời nhắc *đang trong giờ bán*** trước khi đổi thành phần suất (`I-011`) | máy giữ vết (người · lúc · cái gì); lời nhắc chưa có | pha 4, đọc nguồn giờ bán của cửa `I-008` |
| **Thêm · bỏ một thành phần của suất**, đổi tên món, bán lại món đã ngừng | chưa có cửa; bỏ một thành phần còn vướng *không xoá* (`QD-50`) | khi chủ quán cần — một lát sau, kèm ADR nếu cần đổi lược đồ |
| **Yêu cầu gốc của khách** (vế *"tổ hợp khác tổ hợp khách gửi"* của đối chiếu `I-010`) | không cất: cửa từ chối chứ không sửa, nên tổ hợp đã ghi **là** tổ hợp đã gửi | — |

[↑ đầu file](#top)
