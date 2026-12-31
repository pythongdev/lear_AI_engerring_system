<a id="top"></a>
# Hợp đồng API — khuôn, luật đọc, luật đổi

Pha 3 · bước `P3-04` · viết 2026-10-06 (Claude Code). File đầu tiên của `docs/product/3-be/`, và nó mở
thư mục ấy (**ADR-035** luật 2). Quyết định *hợp đồng thắng code* và vì sao chọn định dạng này:
`docs/decisions.md` **ADR-084**. Thước của pha 3 (ô ghi, cửa ghi, lời từ chối tới người dùng qua tên):
**ADR-082**.

**Hai file, một owner** — hàng *Hợp đồng API* của `CLAUDE.md` §2:

| File | Giữ gì |
|---|---|
| [`openapi.yaml`](openapi.yaml) | **hợp đồng máy đọc**: đường gọi, chữ ký, schema, mã lỗi, bảng tên từ chối → mã. Pha 4 sinh type từ nó. |
| **file này** | khuôn của file trên, luật đọc mỗi phần, luật đổi, và lệnh chấm nó với code |

**File này KHÔNG sở hữu:**
- **luật nghiệp vụ** — một mã lỗi nói *luật nào vừa chặn*, không định nghĩa luật ấy. Luật ở
  `quality/invariants.md` và `master_plan/shop-facts.md`; hợp đồng trỏ, không chép (**F-001**);
- **quyền theo vai** — ma trận vai × thao tác ra đời ở `P3-05`, trong một file mới của thư mục này;
- **tên bảng, cột, ràng buộc** — file migration thắng (**ADR-053** luật 2). Bảng ánh xạ ở §4 **theo**
  migration, không đặt tên cho nó;
- **chữ hiện cho người dùng** ứng với mỗi mã, và cái gì hiện ở đâu — pha 4.

---

## 1. Định dạng — OpenAPI 3.1, một file YAML, bắt đầu rỗng đường gọi

Hợp đồng là **một** file [`openapi.yaml`](openapi.yaml) theo OpenAPI **3.1**. Pha 4 sinh type từ đó
bằng công cụ của pha 4 — chọn công cụ nào là việc của pha ấy; định dạng này là định dạng mà các công cụ
sinh type phổ biến cùng đọc.

Ngày mở (2026-10-06) file có `paths: {}` — **không một đường gọi nào**. Mỗi lát `P3-05`…`P3-12` thêm
đường gọi của mình **cùng lượt** dựng cửa của nó, và Gate 1g (§9) bắt hai bên đi cùng nhau. Danh sách
đường gọi ở `master_plan/prompt-fullstack.md` §3.6 là **đề xuất** viết trước lược đồ (kế hoạch pha 3 §1);
không chép nó vào đây "cho đủ".

Tên trường trong JSON: **snake_case tiếng Anh**; trường ứng với một cột thì **trùng tên cột**
(`01-quy-uoc-du-lieu.md` `QD-01`) — một tên, ba tầng, không bảng dịch nào ở giữa.

**Danh tính ở cửa ghi:** cookie `banhcuon_phien`, `taikhoan.NewAuthenticator` tra băm SHA-256
của mã phiên theo ADR-109. Cookie HttpOnly, Secure, SameSite=Strict, Path=/, sống 7 ngày.
Quyền vẫn do `authz.RunAs` kiểm trong giao dịch. `GET /people` thuộc lớp `nguoi_quan`.
Đăng nhập, đăng ký và đặt lại mật khẩu công khai; đường khách QR/web và các đường đọc khác
được giữ theo security của hợp đồng. Cửa ghi từ Origin khác `BANHCUON_ORIGIN` bị từ chối.

## 2. Khuôn viết — để một lệnh đọc được mà không cần trình đọc YAML

Gate 1g đọc file bằng một bộ đọc khuôn, không phải trình đọc YAML đầy đủ — cùng lối Gate 1f đọc SQL
(**ADR-083**). Vì vậy file giữ năm điều:

1. Thụt **hai dấu cách** mỗi bậc; dòng chú thích mở đầu bằng `#`.
2. Khoá đường gọi nằm ở bậc 1 dưới `paths:`, mở đầu bằng `/`; phương thức (`get` · `post` · `put` ·
   `patch` · `delete`) ở bậc 2 ngay dưới nó. Tham số đường dẫn viết `{tên}`. Miền còn dùng mẫu của
   `net/http` viết đúng `{tên}`; miền đã sang Gin viết `:tên` và Gate 1g đổi `:tên` thành `{tên}` trước khi so
   (`QC-12`, từ `T-150`), nên hai phía vẫn so được từng chữ.
3. Enum mã lỗi ở `components.schemas.ErrorCode.enum`, mỗi mã một dòng `- mã`; status của mỗi mã ở
   `ErrorCode.x-http-status`, mỗi dòng `mã: status`.
4. Bảng ánh xạ ở khoá gốc `x-constraint-errors`, mỗi dòng `tên: giá trị` (§4).
5. Không neo, không gộp khối (`&` · `*` · `<<`), không viết một ánh xạ trên một dòng ngoài `{}` rỗng.

Phần còn lại của file (schema của request, response) viết tự do theo OpenAPI 3.1.

## 3. Hình lỗi chung

Mọi lời từ chối của mọi đường gọi trả **cùng một hình** — schema `Error` của hợp đồng:

| Trường | Bắt buộc | Nghĩa |
|---|:--:|---|
| `code` | có | một giá trị của `ErrorCode`. FE chọn cách hiện **theo mã** — không theo status, không theo chữ |
| `field` | không | tên trường của yêu cầu gây lỗi, khi lỗi chỉ được về đúng một trường |

**Không có trường chữ cho người đọc.** Câu báo lỗi của database **không** bao giờ tới người dùng
(**ADR-082** điểm 5.2); chữ hiện ra là việc của pha 4, đọc từ mã.

**Status đi theo mã**, khai ở `ErrorCode.x-http-status` — mỗi mã đúng một status. Khuôn mở với hai mã
chung, không thuộc luật nào:

| Mã | Status | Khi nào |
|---|:--:|---|
| `internal_error` | 500 | mọi lời từ chối của database mà bảng §4 không ánh xạ ra mã công khai, và mọi lỗi không lường trước. Không bao giờ là *đã ghi* — cửa trả mã này thì giao dịch đã lùi (**ADR-082** điểm 5.3). |
| `invalid_request` | 400 | yêu cầu sai hình: JSON hỏng, thiếu trường bắt buộc, sai kiểu — kể cả tiền không phải số nguyên (§5) hay mốc thiếu độ lệch múi giờ (§6), và thân không phải multipart dài quá 64 KiB (T-431, 2026-12-10, Claude) |

**Mã của một luật do lát dựng cửa của luật ấy thêm**, cùng lượt, kèm test từ chối qua cửa **kiểm đúng
mã ấy** (**ADR-082** điểm 2). Mã viết snake_case tiếng Anh, nói *luật nào chặn*, không nói *màn nào
hiện gì*. Một cửa từ chối vì một câu nghiệp vụ **còn mở** (`U-XXX` · `S-X`) cũng trả một mã riêng của chỗ
đang mở ấy — không lấp bằng mặc định (kế hoạch pha 3 §4).

Code giữ bản của phần này ở `be/internal/apierr/` (`QC-14`): hằng mã, status, hàm dịch lời từ chối của
database và hàm gửi lỗi. Gate 1g so hai bản (§9).

## 4. Bảng tên từ chối → mã — `x-constraint-errors`

Lời từ chối của database tới cửa mang **tên** (`10-quy-uoc-code.md` `QC-10`, kể cả lời từ chối của
trigger từ migration bước 18). Cửa đọc tên, tra bảng này, trả mã theo §3 (**ADR-082** điểm 5). **Owner
của bảng là hợp đồng** — dòng nằm trong `openapi.yaml`, khoá `x-constraint-errors`.

**Mọi tên mà migration dựng có đúng một dòng** — ràng buộc, chỉ mục duy nhất, tên trong lệnh
`RAISE … USING CONSTRAINT` của hàm trigger. Giá trị là một trong ba:

| Giá trị | Nghĩa | Cửa trả |
|---|---|---|
| một mã của `ErrorCode` | luật này tới người dùng như một lời từ chối có tên | mã ấy, status của nó |
| `internal` | **đã xét**: không đường gọi nào làm database từ chối theo tên này, trừ khi hệ thống có lỗi — ví dụ khoá chính, vì `id` do database sinh (`QD-10`) | `internal_error`, ghi lại tên |
| `unreviewed` | **chưa lát nào xét** | `internal_error`, ghi lại tên |

**Ngày mở bảng**: khoá chính là `internal`; mọi tên khác là `unreviewed` — khuôn **không** đoán một
ràng buộc nghĩa là gì với người dùng; người đoán đúng là lát dựng cửa ghi vào bảng ấy. Số dòng đọc bằng
`./scripts/check-api-contract.sh`, không chép về đây (**F-018**).

**Ai sửa dòng nào, khi nào:**

1. **Lát dựng một cửa** xét lại mọi dòng của các bảng mà cửa ấy ghi: tên mà cửa có thể làm database từ
   chối thì thành một mã (thêm mã vào `ErrorCode` nếu chưa có) **hoặc** `internal` kèm lý do ở khối *Nhận
   việc* của lát. Test từ chối qua cửa kiểm **mã**, nên một dòng còn `unreviewed` ở đúng chỗ cửa từ chối
   làm test ấy đỏ — đó là cách bảng này không trôi.
2. **Lượt thêm migration** thêm một dòng cho mỗi tên mới (`unreviewed` nếu chưa có cửa) — Gate 1g đỏ khi
   thiếu. Gỡ hay đổi tên trong migration thì gỡ hay đổi dòng cùng lượt.
3. **Dòng mang mã công khai** có bản trong code: bảng `constraintCodes` ở `be/internal/apierr/`. Hai dòng
   `internal` · `unreviewed` không chép sang code — tên vắng mặt ở bảng code đã là `internal_error`.

## 5. Tiền trên dây

- Số tiền là **số nguyên JSON, đơn vị đồng**, không âm — schema `MoneyVnd`, dịch thẳng `QD-20` ·
  `QD-21`. Không chuỗi, không số có phần lẻ; gửi lên sai hình ⇒ `invalid_request`. Chiều đi của tiền nói
  bằng loại bản ghi, không bằng dấu trừ (`QD-21`).
- Trường tiền mang hậu tố `_vnd`, như cột (`QD-03`), và **luôn có mặt** khi schema khai nó — số 0 là một
  giá trị, không phải vắng mặt.
- **Mọi con số FE hiện ra là con số backend gửi xuống.** FE không cộng giá, không tính phụ thu, không
  tính tổng: giá tính ở một hàm của backend (`P3-06`), và giá client gửi lên không được dùng
  (`quality/invariants.md` **I-013**). Đường đọc nào cần cho FE hiện một tổng thì **trả** tổng ấy.

## 6. Mốc và ngày bán trên dây

- **Mốc** là chuỗi RFC 3339 **có độ lệch múi giờ** — schema `Instant`, một thời điểm tuyệt đối
  (`QD-30`). Backend gửi xuống mốc theo múi giờ của quán (`master_plan/shop-facts.md` §1, kết nối đặt
  múi giờ ấy — `QC-15`). Mốc gửi lên **thiếu** độ lệch ⇒ `invalid_request`: một giờ đồng hồ trần đọc theo
  múi giờ máy nào thì sai theo máy ấy.
- **Mốc tính tiền không nhận từ người gọi.** Backend cấp nó ở nơi ghi, lúc ghi
  (`docs/product/1-system-design/02-thoi-gian-ngay-ban.md` §3). Ngoại lệ duy nhất là lượt **nhập bù**
  từ sổ giấy: mốc của buổi bán trên giấy do người khai, và cửa ấy ghi ai khai (§3 của file ấy, **ADR-037**,
  **I-012**) — lát của nó (`P3-11`) khai trường ấy trong hợp đồng, có tên riêng.
- **Ngày bán** là chuỗi `YYYY-MM-DD` — schema `SaleDate`, do backend quy từ mốc tính tiền theo múi giờ
  quán (`QD-31`). Cửa nào nhận một ngày bán từ người gọi — chẳng hạn chọn ngày để đối soát — thì lát của
  nó nói vì sao ở khối *Nhận việc*, với nguồn.

## 7. Phiên bản

**T-595 (2026-12-30, Claude Code):** hợp đồng không đổi, không tăng bản. Code trả đúng câu đã có ở `PriceLine`: `line_total_vnd` của dòng combo ở đơn đã ghi gồm tiền các suất. Trước đó các cửa đọc đơn, hàng chờ, bảng phục vụ và theo dõi bàn trả riêng giá combo.

**VDB-13 (2026-12-31, Claude Code, ADR-192):** tăng MINOR `0.184.0` → `0.185.0`. Thêm `POST /orders/{sales_order_id}/seating` lớp `quay`: huỷ một đơn đặt trước và chép nó thành lượt gọi ở bàn, trả `TableOrder` của lượt mới. `CustomerOrder` thêm `seated_table_label`: nhãn bàn đơn đã được chuyển vào, null khi chưa. Mã mới: `order_prepayment_not_refunded` (409).

**SMN-18 (2026-12-30, Claude Code, ADR-190 điểm 12):** tăng MINOR `0.183.0` → `0.184.0`. Thêm `PUT /menu-options/{menu_option_id}` (chỉ chủ quán): đổi tên lựa chọn, có lý do; trùng tên trong nhóm trả `menu_option_name_taken`. Đổi lựa chọn mặc định chờ `U-178`, chưa có đường gọi.

**SMN-17 (2026-12-30, Claude Code, ADR-190 điểm 11):** tăng MINOR `0.182.0` → `0.183.0`. Thêm ba cửa `PUT` chỉ chủ quán: `/menu-items/{menu_item_id}/components`, `/menu-items/{menu_item_id}/option-groups`, `/menu-components/{menu_component_id}/stations`. Mỗi cửa gắn, gỡ (và đổi số lượng) trong một lần lưu, gửi lại là không đổi gì. Ba mã mới, đều 409: `menu_item_needs_component`, `menu_item_needs_option_group`, `menu_component_needs_station`. Nhóm lựa chọn thêm `chooses_filling`; món trong combo thêm `detached_option_groups`. Ba cửa `POST` cũ còn nguyên.

**SMN-16 (2026-12-30, Claude Code, ADR-190 điểm 10):** tăng MINOR `0.181.0` → `0.182.0`. Thêm `GET /price-changes` (chỉ chủ quán): các lần đổi giá gốc của thành phần, phụ thu của lựa chọn hay giá combo, chọn bằng `kind` và `target_id`, mới nhất trước, trang sau bằng `before_id`. Không thêm mã từ chối.

**SMN-15 (2026-12-30, Claude Code, ADR-190 điểm 9):** tăng MINOR `0.180.0` → `0.181.0`. Thêm `GET /menu-combos/price-reviews` (combo cần xem lại giá, kèm lý do), `POST /menu-combos/{menu_combo_id}/price-keeping` (*Giữ giá cũ*, phải gửi lại `review_code` của danh sách đang thấy) và `…/price-keeping/{menu_combo_price_decision_id}/undoing` (*Hoàn tác*). Ba mã mới: `menu_combo_price_review_stale` (409), `menu_combo_price_decision_not_found` (404), `menu_combo_price_decision_superseded` (409).

**SMN-14 (2026-12-30, Claude Code, ADR-190 điểm 8):** tăng MINOR `0.179.0` → `0.180.0`. Thêm `GET /menu-drafts` (chỉ chủ quán): giá từng lựa chọn của món và combo chưa bán lần nào, từ chính hàm giá. Món, combo thêm `first_sold_at`. **Đổi hành vi:** `POST /menu-items` tạo món đang ngừng, `POST /menu-combos` tạo combo đang ẩn; gọi `resumption`, `unhiding` lần đầu mới bán, và lần ấy `reason` không bắt buộc (`MenuStartOrResume` thay `MenuResumptionRequest`). Combo chưa bán lần nào sửa được dù đang ẩn và đang giờ bán. Trùng tên combo bị từ chối ngay lúc lập, lúc đổi tên.

**SMN-13 (2026-12-30, Claude Code, ADR-190 điểm 7):** tăng MINOR `0.178.0` → `0.179.0`. Thêm `POST /menu-combos/{menu_combo_id}/unhiding` và `POST /menu-categories/{menu_category_id}/unhiding`; combo thêm `price_set_at`; ba mã mới (409) `menu_combo_not_hidden`, `menu_category_not_hidden`, `menu_combo_name_taken`. Từ bản này lập hay đổi tên combo trùng tên combo đang hiện bị từ chối.

**VDB-12 (2026-12-30, Claude Code, ADR-191):** tăng MINOR `0.177.0` → `0.178.0`. Thêm `POST /table-sessions/{table_session_id}/order-line-cuts` và `PUT /order-lines/{order_line_id}/takeaway` lớp `quay`, `GET /order-line-cuts` lớp `quay_hoac_chu_quan`. `GET /service-board` thêm `cuts` ở phiên và `order_line_id`, `unserved_quantity`, `unfinished_quantity`, `uniform_portions` ở dòng của `rounds`; `GET /production-board` thêm `takeaway_missing`. Số món, dòng và tiền ở mọi đường đọc là phần còn lại sau khi bớt. `GET /counter/station-jobs` có thể trả việc `discarded` của bàn chưa đóng, là phần chuyển được. Mã mới: `order_line_not_found` (404), `order_line_not_editable`, `order_line_quantity_changed`, `order_line_has_served_portions`, `order_line_all_served`, `combo_portions_not_divisible` (409).

**DTN-08 (2026-12-30, Claude Code, ADR-189 điểm 8):** tăng MINOR `0.176.0` → `0.177.0`. Tạo và sửa việc nhận thêm `training_lesson_id` trống được (sửa: vắng là giữ, null là gỡ); `AssignedTask` thêm `training_lesson` gồm mã, tên và cờ ẩn, `MyAssignedTask` thêm `training_lesson` kèm nội dung đúng bài ấy. Hai cửa ghi có thể trả `training_lesson_not_found`, `training_lesson_hidden`. Không có mã lỗi mới, không có cửa mới.

**SMN-12 (2026-12-30, Claude Code, ADR-190 điểm 6):** tăng MINOR `0.175.0` → `0.176.0`. Thêm `PUT /menu-order` lưu thứ tự cả menu một lần và mã `menu_order_stale` (409). `GET /menu` và `GET /menu-categories` trả danh mục, món theo thứ tự chủ quán xếp thay cho theo tên; hình trả không đổi.

**SMN-01, sau duyệt (2026-12-30, Claude Code, ADR-190 điểm 2):** tăng MINOR `0.174.0` → `0.175.0`. `POST /menu-items/{menu_item_id}/components` từ chối phần nhận nhân khi món chưa mang nhóm lựa chọn nào (`invalid_request`, `field` là `menu_component_id` hoặc `component.takes_filling`). Hình thân không đổi, không có mã lỗi mới.

**SMN-04 (2026-12-30, Claude Code, ADR-190 điểm 5):** tăng MINOR `0.173.0` → `0.174.0`. `POST /menu-combos` nhận thêm `surcharges`, không bắt buộc, cùng khuôn và cùng lời từ chối với `PUT /menu-combos/{menu_combo_id}/surcharges`; một mức sai thì combo không được tạo. Thêm `GET /menu-combos/surcharge-suggestions` lớp `chu_quan`: mức theo món lẻ cho một suất, đã nhân số phần nhận nhân. Không có mã lỗi mới.

**SMN-02 (2026-12-29, Claude Code, ADR-190 điểm 3):** tăng MINOR `0.172.0` → `0.173.0`. `POST /option-groups/{option_group_id}/options` từ chối `invalid_request` ở `enables_option_group_ids` khi nhóm được mở đang luôn hiện; khuôn thân và mã không đổi.

**SMN-01 (2026-12-29, Claude Code, ADR-190 điểm 2):** tăng MINOR `0.171.0` → `0.172.0`. `POST /menu-items` nhận thành phần đang có (`menu_component_id`) và nhóm lựa chọn (`option_group_ids`); thành phần mới bắt buộc `station_codes`, một hay nhiều trạm. **Vỡ với bên gọi cũ:** thành phần không trạm bị từ chối, và `component.station_code` của `POST /menu-items/{menu_item_id}/components` thành `station_codes`; bên gọi duy nhất là form của chính app, đổi cùng lượt. Thêm `POST /menu-items/{menu_item_id}/option-groups`, `POST /menu-components/{menu_component_id}/stations`, lớp `chu_quan`. Thành phần trong `GET /menu-categories` thêm `station_codes`. Mã mới (409) `menu_item_option_group_conflict`, `menu_component_station_conflict`, `menu_component_in_open_order`.

**VDB-10 (2026-12-29, Claude Code, ADR-188 điểm 6):** tăng MINOR `0.170.0` → `0.171.0`. `POST /table-sessions/{table_session_id}/closing` nhận thêm `paid_earlier` (vắng là false): khách đã trả từ hôm mở bàn. Mã mới `table_session_not_from_earlier_day` (409) khi phiên không phải của hôm trước hay có lượt của hôm nay; kèm nợ hoặc không có tiền thì `invalid_request` field `paid_earlier`. `GET /sale-days/{sale_date}/cash-reconciliation` và `GET /sale-days/{sale_date}/summary` thêm `paid_earlier_bills`. Màn cũ không gửi trường mới thì không đổi gì.

**DTN-02 (2026-12-29, Claude Code, ADR-189 điểm 4, 5, 6, 9):** tăng MINOR `0.169.0` → `0.170.0`. `POST /training-records` nhận thêm `training_lesson_id`, `submission_code` và có thể trả 200 khi gửi lại; `TrainingRecord` thêm `training_lesson_id`, `training_lesson_name`. Thêm `GET /training-progress` lớp `quay_hoac_chu_quan`, `GET /training-progress/current` và `POST /training-lessons/{training_lesson_id}/view` lớp `nguoi_quan`, `PUT /people/{person_id}/training-sections/{section}` và `POST …/quick-pass` lớp `chu_quan`. Không có mã lỗi mới.

**VDB-08 (2026-12-29, Claude Code, ADR-090 điểm 4 sửa đổi, ADR-188 điểm 2):** tăng MINOR `0.168.0` → `0.169.0`, hình không đổi. `POST /served-marks` với `sales_order_id` nhận cả đơn có bàn, nghĩa là đem ra đúng một lượt của bàn;
trước đó trả `invalid_request`. Lời từ chối còn lại giữ nguyên; màn cũ gửi theo bàn không đổi.

**DTN-01 (2026-12-29, Claude Code, ADR-189 điểm 1, 2, 3, 7):** tăng MINOR `0.167.0` → `0.168.0`. Thêm kho bài học: `GET` · `POST /training-lessons`, `PUT /training-lessons/{training_lesson_id}`, `POST …/hiding`. Đọc lớp `quay_hoac_chu_quan`, ba cửa ghi lớp `chu_quan`. Gửi lên `youtube_link`, nhận về `youtube_code`; sửa phải gửi `version` đã đọc. Mã mới `training_lesson_not_found` (404), `training_lesson_hidden`, `training_lesson_changed` (409).

**TKY-17 (2026-12-29, Claude Code, ADR-182 điểm 9, ADR-186 điểm 3, ADR-187 điểm 2):** tăng MINOR `0.166.0` → `0.167.0`. Góc Tài chính thêm `break_even_status` và `min_cost_days_percent`. Tiền công của ngày có bán mà không ai được tick công là `null`, `missing`, `missing_names` rỗng; trước đây là 0, `final`. `staffing_days`, `unreconciled_dates`, `uncounted_dates` không kể ngày trước hoá đơn đầu tiên.

**VDB-07 (2026-12-29, Claude Code, ADR-188 điểm 3, 9):** tăng MINOR `0.165.0` → `0.166.0`, chỉ thêm trường. `GET /service-board`: mỗi phiên thêm `rounds`, `opened_at`, `arrived_at`, `unserved_since`, `awaiting_payment_since`; gốc thêm `queue` (hàng chờ chung đã xếp) và `cleaning_tables`. `GET /qr-codes/{code}/progress`: mỗi `rounds[]` thêm `items`. `PriceLine` thêm ô không bắt buộc `is_takeaway`, chỉ có ở lượt của bảng quán. `orders_ahead` giữ hình nhưng đổi nghĩa: đếm theo giờ khách tới, đúng hàng mà màn quán bày; bàn bỏ quên từ hôm trước nay nhận null, trừ khi hôm nay có lượt mới trong hàng. Không cửa mới, không mã lỗi mới.

**VDB-05, bản sửa sau duyệt (2026-12-29, Claude Code, ADR-188):** tăng MINOR `0.164.0` → `0.165.0`. `active_orders[]` của `GET /counter/queue` thêm trường bắt buộc `prepaid_surplus_vnd`: tiền khách trả trước vượt tổng đơn. Trước đó hai phần trả trước chỉ tính tới tổng đơn, nên màn không biết quán còn nợ lại khách bao nhiêu.

**VDB-06 (2026-12-29, Claude Code, ADR-091 sửa đổi):** tăng MINOR `0.163.0` → `0.164.0`; mở lớp `quay_hoac_chu_quan` cho `POST /preorder-releases`, để trang Vận hành do chủ quán chưa nhận ca mở cũng nhả được đơn hẹn. Không đổi hình dữ liệu, không thêm mã lỗi.

**VDB-05 (2026-12-29, Claude Code, ADR-188):** tăng MINOR `0.162.0` → `0.163.0`. `GET /counter/queue`: mỗi `active_orders[]` thêm năm trường bắt buộc — `pending_jobs` (việc bếp chưa xong), `made_items` (tên và số cái đã làm, kể cả phần đã đưa), `prepaid_cash_vnd` · `prepaid_transfer_vnd` (tiền trả trước còn dùng được cho đơn, không quá tổng đơn) và `remaining_due_vnd` (còn phải thu). Màn gửi nguyên hai phần trả trước vào `handover` hay `delivered`, không tự cộng. Không đổi đường nào, không thêm mã lỗi.

**TKY-25, bản sửa sau duyệt (2026-12-28, Claude Code, ADR-187 điểm 2, 7):** tăng MINOR `0.161.0` → `0.162.0`. `overview` và `finance` của `/owner-periods` thêm `angle_basis` (`to`, `percent`, `missing_costs`): hôm nay còn đang bán thì nhãn góc chỉ xét các ngày đã bán xong, và nói các ngày ấy còn khoản chưa trừ hay không. `PUT /expense-categories/{expense_category_id}/owner-wage` từ chối bật cờ cho loại còn khoản mua nợ (`invalid_request`, `owner_wage`). `forecast.status` là `finished` cả khi kỳ chỉ còn ngày quán nghỉ.

**TKY-21, bản sửa sau duyệt (2026-12-28, Claude Code, ADR-186 điểm 5, 6):** tăng MINOR `0.160.0` → `0.161.0`. `tables` của `GET /owner-periods/operations` thêm `seated_days`, `peak_days`, `full_unknown_days`: ngày có lượt nhập bù từ sổ giấy đứng ngoài phép sức chứa giờ đông, và không còn bị nói là chưa lúc nào kín bàn.

**TKY-25 (2026-12-28, Claude Code, ADR-187 điểm 7):** tăng MINOR `0.159.0` → `0.160.0`, chỉ thêm ô. Sáu cửa `overview`, `customers`, `operations`, `people`, `finance`, `accounting` của `/owner-periods` thêm `angle` (`ok`, `watch`, `not_enough`), mỗi cửa xét góc của chính nó nên một cửa lỗi không làm sai góc khác. `overview` thêm `channels`; `people` thêm `staffing`; `fixes` thêm `risks`. Không cửa mới, không mã lỗi mới.

**TKY-24 (2026-12-28, Claude Code, ADR-187 điểm 3, 5, 9):** tăng MINOR `0.158.0` → `0.159.0`. Thêm `GET /owner-periods/accounting?period=&date=` (`getOwnerPeriodAccounting`, chỉ đọc): két theo ngày, khách trả bằng gì, tiền đã chi ra, còn phải thu và phải trả, tiền bán theo quý, từng ngày của kỳ để tải tệp. Không thuế suất, không số thuế, không tên người. Không đổi cửa cũ.

**TKY-23 (2026-12-28, Claude Code, ADR-187 điểm 1, 2):** tăng MINOR `0.157.0` → `0.158.0`. Thêm `GET /owner-periods/finance?period=&date=` (`getOwnerPeriodFinance`, chỉ đọc): hoà vốn, hai khoản nặng nhất, lãi theo nhịp, tiền tăng thật tính hai đường, ước hết kỳ, hệ số để thử đổi một thứ. Thêm cờ công của chủ quán: `ExpenseCategory.owner_wage` và `PUT /expense-categories/{expense_category_id}/owner-wage` (`khoanchi/dat_cong_chu_quan`). Lớp `chu_quan`, không mã lỗi mới. Từ T-580, mọi `revenue` và `total_vnd` của Tổng kết đã trừ tiền giảm cả đơn (ADR-098 điểm 2).

**TKY-22 (2026-12-28, Claude Code, ADR-187 điểm 8):** tăng MINOR `0.156.0` → `0.157.0`. Thêm `GET /owner-periods/people?period=&date=` (`getOwnerPeriodPeople`, chỉ đọc): giờ công, tiền công, nhịp theo thứ, số người làm được mỗi trạm; chỉ con số, không tên, không mã người. Thêm sổ ai làm được trạm nào: `GET /staff-stations`, `PUT /people/{person_id}/stations/{station_code}` (`nhanvien/danh_dau_tram`). Cả ba lớp `chu_quan`, không mã lỗi mới.

**TKY-19 (2026-12-28, Claude Code, ADR-187 điểm 5):** tăng MINOR `0.155.0` → `0.156.0`. Mua nợ mối: `POST /expenses` và `expense` của `POST /supply-expense-items` nhận thêm `supplier_id`, `document_no`, `on_credit`; `Expense` trả ba ô ấy cùng `supplier_name`; `GET /expenses` thêm `credit_total_vnd`. Cửa mới `PUT /expenses/{expense_id}/supplier`, `GET` · `POST /suppliers`, `PUT /suppliers/{supplier_id}`, `GET …/ledger`, `POST …/hiding`, `POST …/reopening`, `POST /supplier-payments`, `DELETE /supplier-payments/{supplier_payment_id}`, lớp `chu_quan`. Mã mới `supplier_not_found`, `supplier_payment_not_found` (404), `supplier_name_taken`, `supplier_debt_overpaid`, `supplier_has_debt` (409). `paid_from_till` của `Expense` và của bộ lọc nghĩa là *tiền rời két ngày ấy*: khoản mua nợ là `false` dù loại trả từ két; khoản cũ không đổi giá trị nào.

**TKY-21 (2026-12-28, Claude Code, ADR-186 điểm 5, 6):** tăng MINOR `0.154.0` → `0.155.0`. `GET /owner-periods/operations` thêm `stages` (phút chờ giờ đông theo khâu, cộng lại đúng bằng `current.peak_wait_minutes`), `tables` (lượt bàn, phút ngồi, sức chứa ước lượng), `deliveries` (giao đúng hẹn), `outages` (mất điện, mất mạng) và `rules.near_full_percent`. Khâu không tách được thì mang mã `unclear`, không chia đoán.

**TKY-20 (2026-12-28, Claude Code, ADR-187 điểm 6):** tăng MINOR `0.153.0` → `0.154.0`. Thêm việc định kỳ: `GET` · `POST /recurring-tasks`, `PUT /recurring-tasks/{recurring_task_id}`, `POST …/hiding`, `POST …/completions`, `POST …/completions/{completion_id}/voiding`, lớp `chu_quan`. Mã mới `recurring_task_not_found`, `recurring_task_completion_not_found` (404), `recurring_task_name_taken` (409). Ngày hẹn tính lúc đọc; đánh dấu hai lần một ngày là một lần làm.

**TKY-18 (2026-12-28, Claude Code, ADR-187 điểm 3):** tăng MINOR `0.152.0` → `0.153.0`. Thêm `POST /sale-days/{sale_date}/uncounted-closing` (`ket/dong_khong_dem`, lớp `chu_quan`): đóng một ngày đã qua mà không đếm két, bắt buộc lý do. Mã mới `sale_day_closed_uncounted`, `cash_day_counted` (409). `reconciliation_status` của tổng kết ngày thêm `uncounted`; `/owner-period-summary` thêm `uncounted_dates`, và ngày ấy rời `unreconciled_dates`. Đường đọc két, cửa ký và cửa sửa số đếm trả `sale_day_closed_uncounted` cho ngày ấy, không trả số lệch.

**TKY-15 (2026-12-28, Claude Code, ADR-186 điểm 6, 7):** tăng MINOR `0.151.0` → `0.152.0`. Thêm `GET /owner-periods/expansion?period=&date=` (`getOwnerPeriodExpansion`, lớp `chu_quan`, chỉ đọc): năm điều kiện mở rộng và số làm chứng cho bốn hướng. Chỉ nhận `month`, `year`; chưa đủ ba tháng trọn thì điều kiện và hướng là null.

**TKY-13 (2026-12-26, Claude Code, ADR-186 điểm 7, 9):** tăng MINOR `0.150.0` → `0.151.0`. Thêm sổ bài học `GET` · `POST /improvement-trials`, `POST /improvement-trials/{improvement_trial_id}/hiding` (hai cửa ghi `baihoc/them`, `baihoc/an`, lớp `chu_quan`) và `GET /owner-periods/fixes?period=&date=` (`getOwnerPeriodFixes`, chỉ đọc). Mã mới `improvement_trial_not_found` (404). Kết quả trước, sau tính lúc đọc: mỗi bên 28 ngày lịch, dưới 14 ngày đo được thì `trying`.

**TKY-11 (2026-12-26, Claude Code, ADR-186 điểm 5):** tăng MINOR `0.149.0` → `0.150.0`. Thêm `GET /owner-periods/operations?period=&date=` (`getOwnerPeriodOperations`, lớp `chu_quan`, chỉ đọc): số ngày trơn tru, vướng, chưa đủ số; bảy điều kiện; sáu nếp; phút chờ giờ đông. Lần đợi ở `ratings` của `/owner-periods/customers` nay tính từ lúc đơn được duyệt, cùng phép với cửa này.

**Sửa sau duyệt TKY-05, TKY-07 (2026-12-26, Claude Code):** tăng MINOR `0.148.0` → `0.149.0`. `/owner-periods/dishes` thêm `pace`: số mỗi ngày và lên xuống chỉ tính ngày đã bán xong. `/owner-periods/supplies` thêm `price_compared_items`, và `used_vnd`, `revenue_percent` là null khi chưa thứ nào tính được tiền thay vì 0.

**TKY-08 (2026-12-26, Claude Code, ADR-186 điểm 8):** tăng MINOR `0.147.0` → `0.148.0`. Thêm `GET /owner-periods/customers?period=&date=` (`getOwnerPeriodCustomers`, lớp `chu_quan`, chỉ đọc): sáu nhóm khách, khách quay lại, nhu cầu, sao. Chỉ con số: không số máy, không tên, không mã khách.

**TKY-07 (2026-12-26, Claude Code, ADR-186 điểm 3):** tăng MINOR `0.146.0` → `0.147.0`. Thêm `GET /owner-periods/supplies?period=&date=` (`getOwnerPeriodSupplies`, lớp `chu_quan`, chỉ đọc): lượng và tiền dùng từng thứ, giá mua đổi, mua so với dùng. `used_vnd` bằng khoản `supplies` của lãi cùng kỳ.

**TKY-06 (2026-12-26, Claude Code, ADR-186 điểm 6):** tăng MINOR `0.145.0` → `0.146.0`. Thêm `GET /owner-periods/rhythm?period=&date=` (`getOwnerPeriodRhythm`, lớp `chu_quan`, chỉ đọc): tiền bán và đơn giao theo thời tiết so với ngày cùng thứ, trung bình theo thứ, số đơn theo thứ và nửa giờ. Khoảng dùng để tính nằm ở `sample`.

**TKY-05 (2026-12-26, Claude Code, ADR-186 điểm 4, 6):** tăng MINOR `0.144.0` → `0.145.0`. Thêm `GET /owner-periods/dishes?period=&date=` (`getOwnerPeriodDishes`, lớp `chu_quan`, chỉ đọc): suất và từng món của kỳ, đổi bao nhiêu mỗi ngày bán, số tài khoản đang lưu và số bàn gọi lại. Không mang khách nào.

**TKY-04 (2026-12-26, Claude Code, ADR-186 điểm 1):** tăng MINOR `0.143.0` → `0.144.0`. `GET /sale-days/{sale_date}/summary` thêm `order_count` và `last_week` (cùng thứ tuần trước: tiền, số đơn, phần trăm đổi). Không đổi trường cũ nào.

**TKY-02 (2026-12-26, Claude Code, ADR-186 điểm 3):** tăng MINOR `0.142.0` → `0.143.0`. `GET /owner-periods/overview` thêm `profit`, `previous_profit` (tổng lời lãi từng ngày, tách từng loại chi, số ngày còn thiếu và thiếu gì) và ba ô lãi ở `monthly`. Không đổi trường cũ nào, không mang tên người làm.

**TKY-01 (2026-12-26, Claude Code, ADR-186 điểm 1–4):** tăng MINOR `0.141.0` → `0.142.0`. Thêm `GET /owner-periods/overview?period=week|month|year&date=` (`getOwnerPeriodOverview`, lớp `chu_quan`, chỉ đọc): kỳ bất kỳ chứa `date`, từng ngày của hai kỳ, từng tháng của kỳ năm, phần trăm đổi do backend tính. `OwnerPeriodHead` là phần đầu chung cho mọi cửa `/owner-periods/…` về sau. `/owner-period-summary` giữ nguyên.

**T-583 (2026-12-28, Claude Code, ADR-183 điểm 10):** tăng MINOR `0.140.0` → `0.141.0`. `POST /accounts/{account_id}/rejection` nay có thân bắt buộc `{reason}`; bản FE cũ gọi không thân nhận
`invalid_request`, FE và backend đi cùng lượt. `POST /accounts/{account_id}/approval` nhận thêm tài khoản `tu_choi`. `Accounts` thêm `rejection_reason`, null được. Không mã lỗi mới; ba tên ràng buộc của cột mới đã duyệt.

**T-567 (2026-12-25, Claude Code, ADR-183):** tăng MINOR `0.139.0` → `0.140.0`. Thêm bốn đường của người làm: `POST /sessions/google`, `POST /accounts/current/google-link`,
`POST /accounts/current/google-link/release`, `POST /accounts/{account_id}/google-link/release`; sáu mã `account_pending`, `account_no_login_way`, `password_not_set`,
`google_identity_taken`, `google_last_login_way`, `google_not_linked`; ô `google_linked` ở `Session` và `Accounts` cho trang tự gắn và trang duyệt tài khoản. `POST /accounts/current/password` nay trả
`password_not_set` khi tài khoản chỉ có Google. Chín tên ràng buộc của `account_google_identity` đã duyệt: hai chỉ mục và luật *lối vào cuối* thành mã, sáu tên còn lại `internal` vì cửa kiểm trước
(người gỡ, chính chủ, gỡ một lần, mốc nhả, hình của `sub`, khoá ngoại do cửa vừa đọc và khoá dòng tài khoản).

**T-566 lát DB (2026-12-25, Claude Code, ADR-183):** tăng MINOR `0.138.0` → `0.139.0`; chỉ thêm mười tên ràng buộc của `account_google_identity` ở `x-constraint-errors` (khoá chính `internal`, còn lại `unreviewed`); không đổi đường gọi, mã hay thân. `T-567` duyệt từng tên khi dựng cửa.

**T-570 (2026-12-25, Claude Code, ADR-182 điểm 8):** tăng MINOR `0.137.0` → `0.138.0`. `DaySuppliesCost` thêm `unassigned_purchases`: khoản mua thuộc mục có theo dõi lượng mà chưa ghi là thứ nào. Khoản ấy rời `other_expenses`, nên không còn trừ vào lãi.

**TQ3-21 (2026-12-25, Claude Code, ADR-182 điểm 8–13):** tăng MINOR `0.136.0` → `0.137.0`. Thêm `GET /sale-days/{sale_date}/profit` (`getDayProfit`, lớp `chu_quan`, chỉ đọc): năm khoản luôn đủ mặt và đúng thứ tự trong `lines`, lãi, phần trăm, từng thứ nguyên liệu, từng người, từng khoản chi khác và thưởng. Từng loại trả theo tháng đọc ở `GET /monthly-expenses`. Không đổi trường cũ nào.

**T-563 (2026-12-25, Claude Code, ADR-182 điểm 6, 7):** tăng MINOR `0.135.0` → `0.136.0`. Thêm `POST /holiday-bonuses` (`createHolidayBonus`) và `PUT /holiday-bonuses/{holiday_bonus_id}` (`updateHolidayBonus`), lớp `chu_quan`; mã `holiday_bonus_not_found` (404). `HolidayBonus` thêm `spread_days`. Năm tên ràng buộc của `holiday_bonus` đã duyệt: cửa chặn trước từng ca nên đều `internal`.

**TQ3-20 (2026-12-25, Claude Code, ADR-182 điểm 5–7, 10):** tăng MINOR `0.134.0` → `0.135.0`. Thêm `GET /monthly-expenses` (`getMonthlyExpenses`, chỉ đọc), `PUT /expense-categories/{expense_category_id}/billed-monthly` (`setExpenseCategoryBilledMonthly`) và `PUT /expenses/{expense_id}/allocation` (`updateExpenseAllocation`, đi cùng cửa ghi `khoanchi/sua`), đều lớp `chu_quan`. `ExpenseCategory` thêm `billed_monthly`; `Expense` thêm `bill_month`, `spread_days`; ba thân ghi nhận thêm các trường ấy, đều bỏ trống được, và sửa khoản mà không gửi thì giữ số cũ. Không thêm mã lỗi.

**TQ3-19 (2026-12-25, Claude Code, ADR-182 điểm 1–4):** tăng MINOR `0.133.0` → `0.134.0`. Thêm sáu đường lớp `chu_quan`: `PUT /attendance-days/{attendance_day_id}/left-at`, `GET` · `POST /hourly-rates`, `PUT /hourly-rates/{hourly_rate_id}`, `POST /hourly-rates/{hourly_rate_id}/voiding`, `GET /day-wages/{work_date}`; hai mã `hourly_rate_exists` (409), `hourly_rate_not_found` (404). `ArrivalNotice` và `AttendanceDay` thêm trường `leave_at`, `left_at`; `SendArrivalNotice` nhận `leave_at` tuỳ chọn, nên client cũ gửi như trước vẫn đúng. Mười hai tên ràng buộc của lát DB đã duyệt.

**TQ3-18 lát DB (2026-12-24, Claude Code, ADR-182):** tăng MINOR `0.132.0` → `0.133.0`; chỉ thêm 13 tên ràng buộc của `arrival_notice.leave_at`, `attendance_day.left_at` và bảng `hourly_rate` ở `x-constraint-errors` (khoá chính `internal`, còn lại `unreviewed`); không đổi đường gọi, mã hay thân. `TQ3-19` duyệt từng tên khi dựng cửa.

**TQ3-11 (2026-12-24, Claude Code, ADR-175 điểm 6):** tăng MINOR `0.131.0` → `0.132.0`; thêm `GET /owner-day-proposals` (`getOwnerDayProposals`, lớp `chu_quan`, chỉ đọc): bảy luật N1–N7 dạng `{rule_code, params}`, câu chữ do FE ghép. Schema `OwnerDayProposals` · `DayProposal` · `DayProposalParams`, không thêm mã lỗi. R1–R6 không đổi.

**TQ3-10 (2026-12-24, Claude Code, ADR-175 Sửa đổi 2026-12-24):** tăng MINOR `0.130.0` → `0.131.0`; thêm `GET /next-day-prep` (`getNextDayPrep`, lớp `chu_quan`, chỉ đọc): trung bình bốn ngày cùng thứ của từng thành phần, món, combo đang bán; không ngày mẫu nào có bán thì trung bình null. Schema `NextDayPrep` · `NextDayComponent` · `NextDayItem` · `NextDayCombo`, không thêm mã lỗi.

**TQ3-09 (2026-12-24, Claude Code, ADR-175 điểm 7):** tăng MINOR `0.129.0` → `0.130.0`; `current` và `previous` của `GET /owner-period-summary` thêm `sold_components` (số cái theo thành phần đã chụp, kể cả suất trong combo), `by_channel[].order_count` (số hoá đơn) và `best_sellers.items[].is_portion` (từ hai loại thành phần trở lên). Schema mới `SoldComponent` · `PeriodBestSellers` · `PeriodSummaryItem`; `GET /sale-days/{sale_date}/summary` giữ nguyên hình.

**TQ3-08 (2026-12-24, Claude Code, ADR-165 Sửa đổi 2026-12-24):** tăng MINOR `0.128.0` → `0.129.0`; `GET /day-rhythm` thêm `day_orders` ở mỗi ô và `day_peak_from` · `day_peak_to` · `day_quiet_from` của chính ngày được hỏi. Mức thường không đổi một số nào, không thêm mã lỗi.

**TQ3-07 (2026-12-24, Claude Code, ADR-175 điểm 7):** tăng MINOR `0.127.0` → `0.128.0`; `GET /owner-period-summary` thêm `purchase_total` bắt buộc (schema `PeriodPurchaseTotal`): số thứ cần mua theo gợi ý, tổng tiền, số thứ chưa có giá, số thứ chưa tính được, cộng từ chính các dòng `supply`. Trường cũ giữ nguyên, không thêm mã lỗi.

**TQ3-06 (2026-12-24, Claude Code, ADR-175 điểm 7):** tăng MINOR `0.126.0` → `0.127.0`; thêm `GET /daily-minimums/{sale_date}` (`getDailyMinimum`, lớp `chu_quan`, chỉ đọc), schema `DailyMinimumOfDay`: ngày chưa đặt trả `daily_minimum` null, không lấy số ngày trước. Cửa ghi `PUT` không đổi, không thêm mã lỗi.

**T-541 (2026-12-23, Claude Code, ADR-177):** tăng MINOR `0.125.0` → `0.126.0`; thêm `GET /healthz` (`getHealth`, công khai, chỉ đọc): 200 khi database trả lời, 500 `internal_error` khi không. Không đổi đường nào có sẵn, không thêm mã lỗi. Mọi lời đáp mang thêm header `X-Request-Id` để dò nhật ký; client không cần đọc.

**VH3-10 (2026-12-23, Claude Code, ADR-174):** tăng MINOR lên `0.124.0` (nhánh `VH3` tách ở `0.122.0`; `0.123.0` là T-521 đã nằm ở `P4A-01`, nên bỏ qua để khỏi trùng khi gộp); `0.124.0` → `0.125.0` khi gộp `P4A-01` 2026-12-23, vì bản `0.124.0` đã commit ở nhánh chưa có các cửa nhận xét của T-521. `GET /counter/queue`: mỗi `orders[]` thêm `items` bắt buộc (mảng `ServiceBoardItem`) — số cái theo thành phần và nhân mà đơn sẽ thêm vào bảng phục vụ khi duyệt; `served` 0, `missing` = `ordered`. Không đổi `active_orders`, quyền hay mã lỗi.

**YEUTHICHMOI-14 (2026-12-22, Claude Code, ADR-171):** tăng MINOR `0.121.0` → `0.122.0` (đổi từ `0.120.0` → `0.121.0` khi gộp `P4A-01` sau TKK-04, 2026-12-22). `FavouriteLine` thêm `image_url` (bắt buộc, chuỗi hay null): đường đọc ảnh của món (`/menu-items/{id}/image`) hay combo (`/menu-combos/{id}/image`), null khi chưa có ảnh, đọc lúc đọc kể cả món đã ngừng bán và combo đã ẩn; suất `FavouriteLinePortion` không mang ảnh. Không thêm cửa: hai cửa đọc ảnh vốn không lọc ngừng bán hay ẩn. Lệnh ghi và `POST /price-quotes` không đổi.

**TKK-04 (2026-12-21, Claude, ADR-156 điểm 10 — lát dọn):** tăng MINOR `0.120.0` → `0.121.0` (đổi từ `0.117.0` → `0.118.0`, rồi `0.118.0` → `0.119.0`, rồi `0.119.0` → `0.120.0`, khi gộp `P4A-01` sau YEUTHICHMOI-09, YEUTHICHMOI-13 và T-525, 2026-12-22); bỏ `PUT /customer-accounts/current/delivery-profile` (`saveCustomerDelivery`, mã cửa `khach/luu_giao`), schema `CustomerDelivery` và ba trường `delivery_name` · `delivery_phone` · `delivery_address` của `CustomerProfile` — FE đọc bộ giao ở sổ địa chỉ từ TKK-05. `MAJOR` còn `0` nên bỏ trường vẫn tăng `MINOR` (§7).
**T-525 (2026-12-22, chủ repo chọn, ADR-090 sửa đổi):** tăng MINOR `0.119.0` → `0.120.0` (đổi từ `0.118.0` → `0.119.0` khi nhập lên `P4A-01` sau YEUTHICHMOI-13, 2026-12-22); mở lớp `quay_hoac_chu_quan` cho `POST /production-batches/{id}/rollback`, `POST /station-job-transfers`, `POST /wrong-make-notes`, `POST /wrong-make-notes/{id}/cancellation`, `POST /table-sessions/{table_session_id}/bill-request` và `POST /table-sessions/{table_session_id}/closing` — chủ quán không cần nhận ca. Không đổi hình dữ liệu; sinh lại type FE.

**T-515 (2026-12-21, chủ repo, ADR-090 sửa đổi):** tăng MINOR `0.116.0` → `0.117.0` (đổi từ `0.115.0` → `0.116.0` khi nhập lên `P4A-01` sau TKK-03, 2026-12-21); mở lớp `quay_hoac_chu_quan` cho `POST /production-batches` (bấm mẻ) và `GET /counter/station-jobs` (đọc việc trạm) — chủ quán không cần nhận ca. Không đổi hình dữ liệu; sinh lại type FE.

**TKK-02 (2026-12-11, theo phiếu Claude, ADR-156):** tăng MINOR `0.107.0` → `0.108.0` (đổi từ `0.100.0` → `0.101.0` khi nhập lên `P4A-01` sau T-446, T-461, T-447, T-462, T-448, QLN-02, 2026-12-15; trước đó `0.99.0` → `0.100.0` khi VH-24 vào trước, 2026-12-11); thêm 11 đường gọi — đổi tên, đổi số, đổi Gmail, xoá tài khoản, năm cửa sổ địa chỉ `/customer-accounts/current/delivery-addresses…` (lớp `khach`) và hai cửa chủ quán `/customer-account-deletions…` (lớp `chu_quan`, *Sửa đổi 2026-12-10 (U-134)*); schema `CustomerReauth` (gửi đúng một trong `current_password` · `google_credential`), `DeliveryAddress`, `DeliveryAddressInput`, `DeliveryAddressList`, `DeletedCustomer`, `DeletionList`; mã mới `delivery_address_limit_reached` (422) và `delivery_address_not_found` (404); duyệt 26 tên `unreviewed` của TKK-01 (8 tên mang mã công khai, 18 tên `internal`). `PUT …/delivery-profile` giữ hình cũ nhưng thành lớp đệm ghi địa chỉ mặc định, `CustomerProfile.delivery_*` đọc từ địa chỉ ấy. Sinh lại type FE.

**QLN-02 lát BE (2026-12-14, Claude Code, ADR-160):** tăng MINOR `0.106.0` → `0.107.0` (đổi từ `0.102.0` → `0.103.0` khi nhập lên `P4A-01` sau T-461, T-447, T-462, T-448, 2026-12-14). Thêm bốn đường `/arrival-notices` (gửi · đọc theo ngày làm · xác nhận · tin của tôi), hai cửa ghi `tingioden/gui` (`chu_quan`) và `tingioden/xac_nhan` (`nguoi_quan`), hai mã `arrival_notice_not_found` (404) · `arrival_notice_replaced` (409). Duyệt 14 tên `arrival_notice_*`: mã dấu → `submission_code_conflict`, hình mã dấu → `invalid_request`, người nhận không có → `person_not_found`, xác nhận tin đã thay → `arrival_notice_replaced`; mười tên còn lại cửa không chạm hay chặn trước ⇒ `internal`. `reminder_count` tính lúc đọc (ADR-160 điểm 4).

**QLN-07 lát BE (2026-12-17, Gemini theo phiếu Claude, ADR-165):** tăng MINOR `0.111.0` → `0.112.0`. Thêm `GET /day-rhythm` (chỉ đọc, lớp `chu_quan`), nhận `sale_date` tuỳ chọn (mặc định hôm nay giờ Việt Nam) và trả nhịp đơn mười ô nửa giờ `06:00`–`10:30` từ bốn ngày cùng thứ gần nhất (chỉ chia cho ngày có bán), kèm khoảng *Đông nhất* và mốc *Vắng từ*; schema `DayRhythm` · `DayRhythmSlot`, không thêm mã lỗi mới.

**QLN-05 lát DB + BE (2026-12-16, Claude Code, ADR-164):** tăng MINOR `0.110.0` → `0.111.0`. Thêm `GET` · `POST /quick-notes`, `GET /quick-notes/end-of-day` (cửa đọc cuối buổi: ghi chú chưa xong, chưa ẩn của ngày bán được hỏi), `PUT /quick-notes/{quick_note_id}/done`, `POST …/hiding`; ba cửa ghi `ghinhanh/them` · `ghinhanh/danh_dau` · `ghinhanh/an` (cả ba `chu_quan`); mã mới `quick_note_not_found` (404); schema `QuickNoteInput` · `QuickNoteDoneInput` · `QuickNote` · `QuickNotes`. Mười tên ràng buộc của `quick_note` được xét ngay: chữ sai hình `invalid_request` (cửa kiểm trước), còn lại `internal` (ngày, người, mốc do database và phiên đặt; cặp xong, cặp ẩn do câu của cửa ghi cùng lúc). Sinh lại type FE.

**QLN-04 lát DB + BE (2026-12-16, Claude Code, ADR-163):** tăng MINOR `0.109.1` → `0.110.0`. Thêm `GET` · `POST /quick-reminders`, `PUT /quick-reminders/{quick_reminder_id}`, `POST …/hiding`, `POST …/sendings`; bốn cửa ghi `nhacnhanh/them` · `nhacnhanh/sua` · `nhacnhanh/an` · `nhacnhanh/gui` (cả bốn `chu_quan`); mã mới `quick_reminder_not_found` (404); schema `QuickReminderInput` · `QuickReminder` · `QuickReminders` · `QuickReminderSendingInput` · `QuickReminderSending`. Mười một tên ràng buộc của `quick_reminder` và `quick_reminder_send` được xét ngay: chữ và dấu sai hình `invalid_request` (cửa kiểm trước), dấu trùng `submission_code_conflict` (đường gửi lại, chạy lại cả giao dịch), còn lại `internal`. Gửi lại cùng dấu so mã câu; tin đi qua `hoptin/ghi` với dấu `<dấu>:<person_id>`. Sinh lại type FE.

**T-506 (2026-12-16, Claude Code):** tăng PATCH `0.109.0` → `0.109.1`; chỉ đổi chữ mô tả: hai chỗ nhắc ADR thời tiết đổi `ADR-161` → `ADR-162` (số 161 đã thuộc ADR cửa gọi món QR của T-498). Không đổi đường gọi, mã hay thân.

**QLN-03 lát BE (2026-12-15, Claude Code, ADR-162):** tăng MINOR `0.108.0` → `0.109.0`. Thêm `PUT` · `GET /weather-days/{sale_date}`, cửa ghi `thoitiet/ghi` (`chu_quan`), schema `WeatherCode` · `WeatherDayInput` · `WeatherDay` · `WeatherDayRead`; không mã lỗi mới. Duyệt 4 tên `weather_day_*`: ghi thêm sai → `invalid_request`; khoá chính, khoá ngày (cửa chỉ ghi ngày mai bằng upsert) và khoá ngoại người (người của phiên) không chạm ⇒ `internal`.

**QLN-08 (2026-12-20, Claude Code, ADR-167):** tăng MINOR `0.114.0` → `0.115.0`. Thêm `POST /quick-notes/{quick_note_id}/recording` (multipart một trường `file`, cửa ghi `ghinhanh/ghi_am`, lớp `chu_quan`) và `GET /quick-notes/{quick_note_id}/recording` (tệp `audio/*`, lớp `chu_quan`); `QuickNote` thêm `has_recording` (boolean, bắt buộc) ở mọi đường trả ghi chú; ba mã mới `quick_note_done` (409) · `quick_note_recording_exists` (409) · `quick_note_recording_missing` (404). Duyệt sáu tên ràng buộc của `quick_note_recording`: `quick_note_recording_one_per_note_key` → `quick_note_recording_exists`, năm tên còn lại `internal`.

**Nhập T-520…T-524 vào `P4A-01` (2026-12-23, Claude Code):** hai lát dưới từng tăng `0.116.0` → `0.118.0` trên nhánh riêng; khi gộp sau YEUTHICHMOI và TKK-04 (`0.122.0`), cả hai gộp thành một bước MINOR `0.122.0` → `0.123.0`. ADR-168 của hai lát đổi số thành **ADR-173** (trùng số với *ảnh bộ món*).

**T-521 lát BE (2026-12-22, Claude Code, ADR-173 — số ADR trùng *ảnh bộ món* trên `P4A-01`, người nhập nhánh đánh lại):** tăng MINOR `0.117.0` → `0.118.0`. Thêm bảy đường: `POST /table-session-ratings` và `GET /table-session-ratings/{rating_ref}?device_key=` (lớp `cong_khai`), `POST /table-sessions/{table_session_id}/notes` và `GET /table-session-notes/mine` (lớp `nguoi_quan`), `GET /table-sessions/feedback` (lớp `quay_hoac_chu_quan`), `POST /table-session-ratings/{table_session_rating_id}/hiding` · `POST /table-session-notes/{table_session_note_id}/hiding` (lớp `chu_quan`); bốn cửa ghi `nhanxet/cham_sao` · `nhanxet/ghi_chu` · `nhanxet/an_sao` · `nhanxet/an_ghi_chu`; `TableProgressSession` thêm `rating_ref` (bắt buộc); năm mã mới `table_session_feedback_closed` (409) · `table_session_rating_already_hidden` (409) · `table_session_note_already_hidden` (409) · `table_session_rating_not_found` (404) · `table_session_note_not_found` (404) — hai mã 404 cho cửa ẩn nhận mã dòng không có, phiếu không nêu; schema `RatingRef` · `DeviceKey` · `TableSessionRatingInput` · `TableSessionRating` · `TableSessionRatingStatus` · `TableSessionNoteInput` · `TableSessionHidingInput` · `TableSessionFeedbackRating` · `TableSessionNote` · `TableSessionFeedbackSession` · `TableSessionFeedback` · `MyTableSessionNote` · `MyTableSessionNotes`. Duyệt 27 tên `unreviewed` của T-520: chữ, lý do ẩn, sao, khoá máy sai hình → `invalid_request` (cửa xét trước); hai trigger `*_hidden_final_check` → `…_already_hidden`; còn lại (khoá chính, mã phiên do database sinh, khoá ngoại tới dòng cửa vừa tìm, mốc sau lúc tạo, mốc thay một lần, `table_session_rating_one_current_key` vì cửa khoá theo phiên và máy trước khi thay) → `internal`.

**T-520 lát DB (2026-12-21, Claude Code, ADR-173):** tăng MINOR `0.116.0` → `0.117.0`; chỉ thêm 27 tên ràng buộc của cột `table_session.rating_ref` và hai bảng `table_session_rating` · `table_session_note` ở `x-constraint-errors` với giá trị `unreviewed`; không đổi đường gọi, mã hay thân. Lát BE `T-521` duyệt từng tên khi dựng cửa.
**YEUTHICHMOI-13 (2026-12-22, Claude Code, ADR-169):** tăng MINOR `0.118.0` → `0.119.0`. `FavouriteLine` thêm `item_name` (tên món, hay tên combo với dòng combo) và `option_names` (cùng thứ tự `option_ids`), cả hai bắt buộc; `portions` của nó đổi sang schema mới `FavouriteLinePortion` (hình `PriceLinePortion` cộng `item_name`, `option_names`). Tên đọc từ bảng thực đơn lúc đọc, kể cả món đã ngừng bán; không cất vào yêu thích, không migration. Thân ghi và `POST /price-quotes` không đổi. Không thêm mã lỗi; sinh lại type FE.

**YEUTHICHMOI-09 (2026-12-21, Claude Code, ADR-168):** tăng MINOR `0.117.0` → `0.118.0` (đổi từ `0.115.0` → `0.116.0` khi gộp `P4A-01` sau TKK-03 và T-515 vào nhánh lane, 2026-12-21). Thêm schema `FavouriteSetImageKey` (enum chín khoá ảnh trình bày, owner danh sách ảnh bộ món); `FavouriteSet` thêm `image_key` (bắt buộc, khoá hoặc `null` — khoá đã rời danh sách đọc ra `null`); thân `POST` và `PUT …/favourite-sets` nhận `image_key` tuỳ chọn, thiếu = `null`, khoá lạ hay sai kiểu trả `invalid_request` field `image_key`. Không thêm mã lỗi. Duyệt tên ràng buộc `customer_favourite_set_image_code_format_check` → `internal`.

**QLN-06 lát BE (2026-12-17, Gemini theo phiếu Claude, ADR-166):** tăng MINOR `0.113.0` → `0.114.0`. Thêm năm đường lớp `chu_quan`: `PUT /pay-rhythms/{person_id}`, `POST /wage-entries`, `PUT /wage-entries/{wage_entry_id}`, `POST /wage-entries/{wage_entry_id}/voiding`, `GET /wage-book?from=&to=`; bốn cửa ghi `tiencong/dat_nhip_tra` · `tiencong/ghi` · `tiencong/sua` · `tiencong/bo` (cả bốn `chu_quan`); ba mã mới `pay_rhythm_not_set` (409) · `wage_entry_exists` (409) · `wage_entry_not_found` (404); schema `PayRhythm` · `PayRhythmInput` · `WageEntry` · `WageEntryInput` · `WageEntryAmendment` · `WageEntryVoiding` · `WageBook`. Duyệt 14 tên ràng buộc của `person.pay_rhythm_code` và `wage_entry`: `wage_entry_one_live_key` → `wage_entry_exists`, `wage_entry_worker_person_fkey` → `person_not_found`, `wage_entry_positive_amount_check` · `person_pay_rhythm_check` → `invalid_request`, mười tên còn lại `internal`.

**QLN-06 lát DB (2026-12-17, Claude Code, ADR-166):** tăng MINOR `0.112.0` → `0.113.0`; chỉ thêm 14 tên ràng buộc của cột `person.pay_rhythm_code` và bảng `wage_entry` ở `x-constraint-errors` với giá trị `unreviewed`; không đổi đường gọi, mã hay thân. Lát BE của QLN-06 duyệt từng tên khi dựng cửa.

**QLN-02 lát DB (2026-12-14, Claude Code, ADR-160):** tăng MINOR `0.105.0` → `0.106.0` (đổi từ `0.101.0` → `0.102.0` khi T-461, T-447, T-462, T-448 vào trước, 2026-12-14); chỉ thêm 14 tên ràng buộc của bảng `arrival_notice` ở `x-constraint-errors` với giá trị `unreviewed`; không đổi đường gọi, mã hay thân. Lát BE của QLN-02 duyệt từng tên khi dựng cửa.

**T-448 (2026-12-14, phiếu Claude, ADR-158 điểm 4):** tăng MINOR `0.104.0` → `0.105.0` (đổi từ `0.103.0` → `0.104.0` khi T-462 vào trước, 2026-12-14); thêm `POST /orders/{sales_order_id}/needed-at`, lớp `quay_hoac_chu_quan`, nhận và trả `customer_needed_at` (`Instant`), ghi vết người đổi, chỉ cho đơn confirmed chưa có việc trạm ở kênh pickup · delivery · phone_preorder. Đổi giờ không tự nổ đơn. Mô tả duyệt đơn web hẹn xa giữ confirmed tới mốc cần hàng trừ 20 phút; `/preorder-releases` nhả cả đơn phone_preorder · pickup · delivery tới mốc; `/preorder-reminders` gồm đơn web có giờ hẹn confirmed · in_progress. Sinh lại type FE.

**T-462 (2026-12-14, phiếu Claude, ADR-159):** tăng MINOR `0.103.0` → `0.104.0`; thêm `GET /order-callbacks` trả `{callbacks: OrderCallbackEntry[]}` và `POST /orders/{sales_order_id}/callback` nhận `OrderCallbackRequest`, trả `OrderCallback`; thêm mã `order_callback_not_found` (404). Chín tên ràng buộc của `sales_order_callback` đã được xét và đều là `internal`; sinh lại type FE.

**T-447 (2026-12-13, phiếu Claude, ADR-158):** tăng MINOR `0.102.0` → `0.103.0` (đổi từ `0.101.0` → `0.102.0` khi T-461 vào trước, 2026-12-14); thêm `POST /orders/{sales_order_id}/urgency` và `/urgency/clearing`, cả hai trả `OrderUrgency`; `CounterQueue.active_orders` thêm `urgent_since` bắt buộc, có thể null. `OrderUrgencyRequest.reason` nhận `staff` hoặc `late_pickup`. Chín tên ràng buộc còn lại của bảng dấu gấp là `internal`; `sales_order_urgency_order_state_check` ánh xạ `order_transition_not_allowed` (409). Sinh lại type FE.

**T-461 (2026-12-13, Claude Code, ADR-159):** tăng MINOR `0.101.0` → `0.102.0`; chỉ thêm 9 tên ràng buộc của lát DB *Cần gọi lại* (`sales_order_callback_*`) ở `x-constraint-errors` với giá trị `unreviewed`; không đổi đường gọi, mã hay thân. T-462 duyệt từng tên khi dựng cửa.

**T-446 (2026-12-13, Claude Code, ADR-158):** tăng MINOR `0.100.0` → `0.101.0`; chỉ thêm 10 tên ràng buộc của lát DB dấu gấp (`sales_order_urgency_*`) ở `x-constraint-errors` với giá trị `unreviewed`; không đổi đường gọi, mã hay thân. T-447 duyệt từng tên khi dựng cửa.

**VH-24 (2026-12-11, Claude):** tăng MINOR `0.99.0` → `0.100.0`; `ServiceBoardHistory` thêm `options` (tên lựa chọn đã chụp của mục lịch sử đem ra). Sinh lại type FE.

**TKK-01 (2026-12-11, Claude Code, ADR-156):** tăng MINOR `0.98.0` → `0.99.0`; chỉ thêm 27 tên ràng buộc của lát DB (dấu đã xoá, nhả `sub` Google, *đã biết*, sổ địa chỉ) ở `x-constraint-errors` với giá trị `unreviewed`; không đổi đường gọi, mã hay thân. TKK-02 duyệt từng tên khi dựng cửa.

**DKL-02 (2026-12-10, Claude, ADR-157):** tăng MINOR `0.97.0` → `0.98.0`; `CustomerOrder` (lịch sử tài khoản và tra đơn bằng mã) thêm trường bắt buộc `orders_ahead` (`integer | null`) — số lượt trước đơn, chỉ để tham khảo. Sinh lại type FE.

**T-432 (2026-12-10, theo phiếu Claude, ADR-155):** tăng MINOR `0.96.0` → `0.97.0`; thêm 43 tên ràng buộc độ dài ánh xạ `invalid_request` và `maxLength` cho trường thân request ghi vào các cột chữ tương ứng. Sinh lại type FE.

**T-315 (2026-11-24, theo phiếu Claude, ADR-142):** tăng MINOR `0.81.0` → `0.82.0`; thêm cửa sửa tên, giá và thành phần combo ngoài giờ bán, cửa tải và đọc ảnh combo; thêm mã từ chối tương ứng và trường `image_url` cho combo. Sinh lại type FE.

**CHAT-17 (2026-11-10, theo phiếu Claude, ADR-140):** tăng MINOR `0.71.0` → `0.72.0`; mô tả `askChat` ghi nhóm công cụ nguyên liệu đã mở sau nhóm giao việc và đào tạo, chỉ cho lớp `chu_quan`, chỉ dựng đề xuất tới năm cửa `createSupplyItem` · `setSupplyItemPurchaseUnit` · `createSupplyDayEntry` · `updateSupplyDayEntry` · `setSupplyItemReminderRatio`. Con số giữ nguyên chuỗi người nhập, kèm ngày, loại và đơn vị khớp đơn vị đã đặt; sửa con số và đặt tỉ lệ nhắc cần lý do. Không đổi hình dữ liệu; không thêm đường gọi hay mã lỗi.

**T-313 (2026-11-09, theo phiếu Claude):** tăng MINOR `0.70.0` → `0.71.0`; `GET /service-board` thêm `lines` bắt buộc (mảng `PriceLine`) cho mỗi `ServiceBoardSession`: dòng gốc đã chụp của các đơn đã duyệt chưa huỷ trong phiên, theo mã đơn rồi mã dòng tăng; suất combo lồng trong `portions`, phiên chưa có đơn trả `[]`; thêm `lines_total_vnd` bắt buộc — tổng `line_total_vnd` của mọi dòng các đơn ấy, kể cả dòng suất, do backend cộng (ADR-102 điểm 3), không phải số phải thu. Hình dòng giống `GET /counter/queue`, không tính lại giá theo menu. Không đổi tiền, số đếm thành phần hay đường ghi. Sinh lại type FE.

**CHAT-16 (2026-11-09, theo phiếu Claude, ADR-140):** tăng MINOR `0.69.0` → `0.70.0`; mô tả `askChat` ghi nhóm công cụ đào tạo đã mở sau nhóm giao việc cho lớp `quay_hoac_chu_quan`, chỉ dựng đề xuất tới sáu cửa `attachAssignedTaskGuide` · `updateAssignedTaskGuide` · `hideAssignedTaskGuide` · `createTrainingRecord` · `updateTrainingRecord` · `hideTrainingRecord`. Hướng dẫn qua chat chỉ là chữ; ghi nhận mới để người bấm chọn người được ghi. Không đổi hình dữ liệu; không thêm đường gọi hay mã lỗi.

**CHAT-15 (2026-11-09, theo phiếu Claude, ADR-140):** tăng MINOR `0.68.0` → `0.69.0`; mô tả `askChat` ghi nhóm công cụ giao việc đã mở cho lớp `quay_hoac_chu_quan`, chỉ dựng đề xuất tới bốn cửa `createAssignedTask` · `updateAssignedTask` · `hideAssignedTask` · `markAssignedTask`. Không đổi hình dữ liệu; không thêm đường gọi hay mã lỗi.

**CHAT-10 (2026-11-08, theo phiếu Claude, ADR-140):** tăng MINOR `0.67.0` → `0.68.0`; `ChatTurnResponse` của `POST /chat/turns` thêm `proposal` nullable, tham chiếu `ChatProposal`, không thêm vào `required` để tương thích mock FE cũ. Backend luôn trả khoá này; đề xuất hợp lệ kết thúc lượt bằng câu cố định, chưa ghi dữ liệu nghiệp vụ. `lines` và `needs_choice` là mảng không null; mốc đọc theo RFC3339Nano như `sources`. Bản chạy chưa mở nhóm công cụ ghi nào. Không đường gọi mới, không mã lỗi mới; xác nhận ở FE sẽ gọi thẳng cửa màn tay có sẵn. Type FE sinh từ hợp đồng.

**T-308 (2026-11-06, chủ repo):** tăng MINOR `0.66.0` → `0.67.0`; mở lớp `quay_hoac_chu_quan` cho `GET /counter/events`, `GET /counter/queue`, duyệt/từ chối đơn chờ xác nhận và ghi đã đem ra. Không đổi hình dữ liệu; sinh lại type FE. Trang Vận hành của chủ quán giữ luồng nhận đơn theo ADR-097 sửa đổi.

`info.version` theo dạng `MAJOR.MINOR.PATCH`; **mỗi lượt đổi `openapi.yaml` tăng nó** — Gate 1g so với
bản ở `HEAD` và đỏ khi file khác mà phiên bản không lớn hơn.

- **Trước khi pha 4 nhận hợp đồng** (`MAJOR` = 0): mọi lượt đổi tăng `MINOR`; chỉ đổi chữ mô tả thì tăng
  `PATCH`.
- **Sau đó:** bỏ hay đổi nghĩa một trường, một mã, một đường gọi ⇒ tăng `MAJOR`; thêm ⇒ `MINOR`; chỉ mô tả
  ⇒ `PATCH`.
- **Không phiên bản trong đường dẫn** (không tiền tố kiểu `/v1`). Quán có một backend và một FE, triển
  khai cùng nhau; hai phiên bản đường gọi chạy song song là thứ không ai cần mà phải giữ cả hai.

**T-243 (2026-11-04, theo phiếu Claude):** tăng MINOR `0.61.0` → `0.62.0`; thêm `POST /menu-items/{menu_item_id}/resumption` (`resumeMenuItem`), chủ quán bán lại chính món đã ngừng bằng lý do bắt buộc. Trả `{ menu_item_id }`; món đang bán trả `menu_item_not_discontinued` (409), không ghi. Cửa nội bộ `menu/moc_ngung_ban` sở hữu mốc dùng chung theo ADR-126 *Sửa đổi 2026-11-04*; hợp đồng ngừng bán không đổi. Sinh lại type FE.

**T-223 (2026-11-04, theo phiếu Claude):** tăng MINOR `0.60.0` → `0.61.0`; `POST /orders/{sales_order_id}/departure` ghi `made` → `served` qua chuyển việc rồi chuyển đơn sang `delivering` trong cùng giao dịch; còn `pending` thì từ chối `delivery_jobs_not_made` (409), không đổi gì. Bỏ `delivery_served_mark_undecided`; sinh lại type FE.

**T-246 (2026-10-24, Codex được chủ repo cho phép xuyên tầng, ADR-127):** tăng `0.49.0` → `0.50.0`. `AssignedTask` thêm `due_at` luôn trả, nullable cho việc cũ. `CreateAssignedTask` bắt buộc hạn RFC3339 có offset; `UpdateAssignedTask` nhận tuỳ chọn, bỏ trường giữ nguyên, có trường không cho null/rỗng. Lỗi vẫn dùng `invalid_request`, field `due_at`. Sinh lại type FE.

**T-227 (2026-10-22, phiếu Claude, ADR-125):** tăng MINOR `0.48.0` → `0.49.0`; closing bỏ `table_session_has_open_orders`, huỷ việc chưa ra và chỉ thu suất đã ra hết; tiền phiên, service-board và owner-overview dùng cùng đoạn tính theo suất, thành phần không trạm không chặn thu. Thêm `production_batch_has_discarded_jobs` (409), ánh xạ `production_batch_no_discarded_jobs_check`. Đơn đã completed/cancelled giữ nguyên theo phần làm rõ điểm 4; Claude sinh lại type FE ở clone chính.

**T-218 (2026-10-20, phiếu Claude):** tăng MINOR `0.46.0` → `0.47.0` (dựng trên `T-217`); `GET /counter/queue` thêm `total_vnd` · `lines` từ ảnh chụp đơn vào `orders`, thêm `active_orders` cho đơn ngoài bàn đang làm với thông tin trao hàng và `unserved_jobs`; sinh lại type FE.

**P3A-09 (2026-10-15):** tăng MINOR `0.33.0` → `0.34.0`, thêm
`GET /owner-overview` và schema bảy mục §8.6; sinh lại type FE.
Mục tiền tạm tính có schema riêng, hiện trả trạng thái chưa có công thức;
không đưa doanh thu đã đối soát vào phản hồi tổng quan.

**T-217 (2026-10-20, phiếu Claude):** tăng MINOR `0.45.0` → `0.46.0`; thêm `GET /counter/station-jobs` lớp `quay`, trả `CounterStationJobs` để quầy đọc lại mã việc trạm và mẻ; giữ nguyên bảng trạm công khai.

**T-211 (2026-10-19, Claude):** tăng MINOR `0.44.0` → `0.45.0`; `OptionGroupAdmin` của `GET /option-groups` thêm `menu_item_ids` (món mang nhóm) — nguồn để màn combo đặt mức phụ thu theo món.

**T-210 (2026-10-19, Claude):** tăng MINOR `0.43.0` → `0.44.0`; topping: `GET /option-groups`, `POST /option-groups/{option_group_id}/options`, `POST /menu-options/{menu_option_id}/hiding` · `/unhiding` (lớp `chu_quan`); năm mã `option_group_not_found` · `menu_option_name_taken` · `menu_option_hidden` · `menu_option_not_hidden` · `menu_option_is_default`; hàm giá trả `409 menu_option_hidden field=option_ids` khi một lựa chọn đã ẩn tại mốc tính; ba tên ràng buộc mới của bước 34 ở `internal`, ba tên cũ của `menu_option` thành mã công khai.

**T-141 (2026-10-19, Claude):** tăng MINOR `0.42.0` → `0.43.0`; hai tên từ chối mới của bước 33 vào `x-constraint-errors` ở mức `unreviewed` (`attendance_day_cancel_note_required_check` · `attendance_day_cancelled_by_owner_check`) — chưa cửa nào huỷ ô chấm công, cửa ấy ra đời thì ánh xạ.

**T-204 (2026-10-19, Claude):** tăng MINOR `0.41.0` → `0.42.0`; `SupplyItem.check_reminder` đổi từ `boolean | null` sang `boolean` — chưa có lần nhập hay lần nhập gần nhất bằng 0 thì `true`, dùng trước lần nhập đầu thì so tỉ lệ (U-102); `GET /supply-check-reminders` có thêm các thứ ấy; sinh lại type FE.

**T-203 (2026-10-19, phiếu Claude):** tăng MINOR `0.40.0` → `0.41.0`, thêm `account_person_is_owner` (409, trường `person_id`) khi duyệt tài khoản gắn vào người mang cờ chủ quán; sinh lại type FE.

**T-257 (2026-10-26, phiếu Claude, ADR-130):** tăng `0.51.0` → `0.52.0`; thêm `POST /menu-items/{menu_item_id}/components`, `MenuCategoryItem.components` và mã `menu_item_component_conflict` (409) cho `menu_item_component_once_key`. Dùng lại cửa `menu/them_mon`, không thêm dòng ma trận. Các ràng buộc trạm được xét là `internal`: id thành phần vừa tạo tồn tại, chỉ chèn một trạm đã kiểm trong năm mã, nên yêu cầu hợp lệ không gây từ chối tại đó. Sinh lại type FE.

## 8. Dấu lần gửi trên dây

Mọi đường gọi **tạo đơn hay tạo lượt gọi**, ở cả năm kênh, nhận dấu lần gửi của `I-024` trong **thân
yêu cầu**, trường `submission_code` — trùng tên cột `sales_order.submission_code`:

- schema `SubmissionCode`: một UUID chữ thường, **phía gửi sinh một lần lúc người bấm gửi**, và gửi lại
  **đúng chuỗi ấy** ở mọi lần gửi lại cùng lần bấm. Backend so từng byte (`QD-61`), không chuẩn hoá.
- Trường bắt buộc: thiếu dấu hay sai hình ⇒ `invalid_request` — một đơn không mang dấu là cách đi vòng
  mà `I-024` chặn, và cột `submission_code` cũng từ chối nó ở tầng 1.
- **Lần gửi lại nhận lại đúng đơn đã sinh**, cùng hình trả về của lần đầu — kể cả khi đơn đã đổi trạng
  thái hay cửa đã đóng sau đó. Cùng dấu mà khác nội dung ⇒ bị từ chối, đơn cũ giữ nguyên. Hai vế này là
  của `I-024`: `P3-07` trả **200** khi gửi lại, `submission_code_conflict` **409** khi nội dung khác; lần tạo trả **201**.
- Dấu nằm trong thân, không trong header: nó là một phần của nội dung được so ở vế *cùng dấu khác nội
  dung*, và type sinh từ hợp đồng bắt FE gửi nó như mọi trường bắt buộc khác.

**Cách so nội dung tại bàn** (`P3-07`, ADR-087, 2026-10-06): đặt hộ so `dining_table_id`; khách so
mã của đơn (`qr_code.code` qua `qr_code_id`) với mã trên đường dẫn. Hai đường khác kênh không phải cùng
nội dung. So số dòng và từng dòng **theo thứ tự**: `menu_item_id`, `quantity`, **tập** `option_ids`,
`is_takeaway`. Không tính lại giá hay đọc menu để quyết gửi lại. Quyền kiểm trước dấu: rời quầy hoặc mã
đã bị thay vẫn bị từ chối, kể cả cùng dấu. Khi tranh chấp khoá duy nhất của dấu hoặc phiên bàn, cửa
chạy lại toàn bộ giao dịch (tối đa bốn lần), từ quyền tới đọc dấu; không gộp theo nội dung.

**Cách so nội dung ngoài bàn** (`P3-08`, ADR-088, 2026-10-09): cùng đường gọi và kênh
(web khác hotline, delivery khác pickup, ngoài bàn khác tại bàn), cùng `handover_code`.
`customer_phone`, `delivery_address`, `customer_name`, `contact_note` so từng byte, vắng mặt tương
đương null; không bỏ khoảng trắng khi ghi hay so. `customer_needed_at` so cùng khoảnh khắc,
không so chuỗi độ lệch múi giờ, sau khi cắt về micro giây (độ chính xác của cột). Các dòng so như tại bàn, dấu đem về luôn mặc định false.
Tra dấu sau quyền và trước I-008: gửi lại trả trạng thái hiện tại cùng ảnh chụp, kể cả quán vừa
ngừng nhận đơn; khác nội dung trả `submission_code_conflict`. Tranh chấp dấu chạy lại cả giao dịch
như tại bàn. Cách thi công: [luồng mang đi](05-luong-mang-di.md).

**Đường tiền** (`P3-09`, ADR-089, 2026-10-09): không tạo đơn mới nên không nhận submission_code.
Mỗi lần bấm thu, hoàn, đếm hay ký là một thao tác; gửi lại không mang nghĩa trả lại kết quả cũ.
Khoá đơn/phiên, chuỗi và khoá duy nhất giữ lời từ chối tương ứng. Cách đọc: [đường tiền](06-duong-tien.md).

## 9. Hợp đồng thắng code — và lệnh chấm điều ấy

**Hợp đồng thắng code** (**ADR-084**): code khác hợp đồng là lỗi của code. Đổi một đường gọi, một mã hay
một dòng ánh xạ là sửa `openapi.yaml` **trước** (tăng phiên bản, §7), rồi sửa code cho khớp, **cùng một
lượt**. Về tên ràng buộc, **migration thắng hợp đồng** (**ADR-053** luật 2): bảng §4 đi theo migration.

| Lệnh | Chạy khi nào | So gì |
|---|---|---|
| `./scripts/check-api-contract.sh` — **Gate 1g** | mọi lượt, kể cả lượt chỉ đổi tài liệu; chỉ đọc file | đường gọi ở hợp đồng ↔ `HandleFunc` · `Handle` trong `be/` (phải nêu phương thức); `ErrorCode` + status ↔ hằng và bảng status ở `be/internal/apierr/`; thư mục cửa ↔ dòng ma trận của [`02-vai-va-quyen.md`](02-vai-va-quyen.md) ↔ khai báo `authz.Door`, lớp hai phía bằng nhau (`P3-05`); tên trong migration ↔ dòng của `x-constraint-errors`; dòng mang mã ↔ `constraintCodes`; phiên bản ↔ `HEAD`. In số mỗi phía; `--list` in từng dòng. Đọc gì, đỏ khi nào: header của script. |
| `TestQC10_MoiTenTuChoiCoDongTrongHopDong` | `./scripts/be-check.sh` (Gate 1, khi `be/` · `db/` đổi) | tập tên đọc từ **database sống** ↔ dòng của `x-constraint-errors` — bắt cả tên Gate 1g không đọc được từ file |
| `TestQC10_LoiTuChoiTriggerMangTen` | cùng chỗ | lời từ chối của trigger tới pgx mang tên, và `apierr` dịch nó qua tên |

**Giới hạn có tên:** Gate 1g **không** so thân request · response với struct Go. Lát nào thêm đường gọi
chứng minh hình trả về bằng test gọi qua cửa trên PostgreSQL thật (**ADR-082** điểm 2), đọc JSON trả về
theo schema của hợp đồng.

## 10. Bước sau đọc gì ở đây

| Bước | Lấy gì |
|---|---|
| `P3-05` | **xong 2026-10-06** — §3 thêm mã của lời từ chối quyền; §4 xét dòng `qr_code_*` (bảng cửa của lát ghi); dòng `person` · `counter_duty` để lại cho lát ghi hai bảng ấy (`P3-11`, lane admin); ma trận cửa × lớp ở [`02-vai-va-quyen.md`](02-vai-va-quyen.md), Gate 1g so nó với code (§9) |
| `P3-06` | **xong 2026-10-06** — §1 thêm sáu đường gọi (tính thử, menu, bốn cửa sửa menu); §3 sáu mã của giá và menu; §4 xét dòng của bảng menu và bảng dòng đơn (`internal`), dòng `sales_order_*` để lại cho phần kênh của cửa tạo lượt gọi (`P3-07` · `P3-08`); hàm và bảng ca: [`03-ham-gia.md`](03-ham-gia.md) |
| `P3-07` | **xong 2026-10-06** — thêm tám đường gọi tại bàn, mười mã; xét ràng buộc của đơn tại bàn, phiên, bàn và hoá đơn; §8 so nội dung và trả lại đơn; [luồng tại bàn](04-luong-tai-ban.md) |
| `P3-08` | **xong 2026-10-09** — ba đường gọi ngoài bàn, bốn mã 409; liên hệ tối thiểu, dấu lần gửi, I-008 cho cả năm kênh và rời quán có chặn S-6; xét năm ràng buộc liên hệ; [luồng mang đi](05-luong-mang-di.md) |
| `P3-09` | hợp đồng 0.6.0; mười một đường gọi; xét mọi tên của bảng tiền; booked_at/ngày bán do đồng hồ giao dịch cấp, ngày ký nhận từ đường dẫn (ADR-089 điểm 3, 5); [đường tiền](06-duong-tien.md) |
| `P3-10` | hợp đồng 0.7.0; chín đường gọi của sản xuất theo mẻ (mẻ, lùi mẻ, đã ra bàn theo số cái, chuyển, ghi chú bánh làm sai, huỷ đơn, bảng nhu cầu); xét ràng buộc của năm bảng sản xuất; [sản xuất theo mẻ](07-san-xuat-theo-me.md) |
| `T-140` | hợp đồng 0.8.0; nợ đơn lẻ kèm `debt_note` ở hai cửa trao, `GET /debts` trả ghi chú; `ket/doi_soat_xong` lớp `chu_quan`, ngày lệch đòi `gap_explanation`, dấu cất `gap_vnd`; khoản chi theo ngày khai; gỡ ba mã chờ lời (ADR-089 *Sửa đổi*); [đường tiền](06-duong-tien.md) |
| `T-142` | hợp đồng 0.9.0; `POST /preorder-releases` (`don/nha_hen`, lớp `quay`) và `GET /preorder-reminders`; đơn đặt trước qua điện thoại nổ ở lần nhắc đầu (ADR-091); [luồng mang đi](05-luong-mang-di.md) |
| `T-138` | hợp đồng 0.10.0; chế độ nghiêm của vết cập nhật và người ghép bàn: thêm ba tên từ chối vào `x-constraint-errors` (ADR-092) |
| `T-143` | hợp đồng 0.11.0; `GET /people`, `GET /counter-duty/current`, `POST /counter-duty`, `POST /counter-duty/end`; cơ chế chọn tên cũ (đã thay bởi ADR-109, T-190); mã `counter_duty_changed` (409), xét ba ràng buộc của `counter_duty`; [vai và quyền](02-vai-va-quyen.md), ADR-085 *Sửa đổi 2026-10-10* |
| `T-147` | hợp đồng 0.12.0; gỡ mã từ chối huỷ đơn Hoàn thành vì đường hoàn chưa sẵn sàng; cửa huỷ nhận đơn Hoàn thành, không đụng tiền (ADR-090 điểm 7 *Sửa đổi 2026-10-10*); [sản xuất theo mẻ](07-san-xuat-theo-me.md) |
| `P3-11`…`P3-12` | §1 thêm đường gọi cùng lượt dựng cửa · §3 mã của luật · §4 xét dòng của bảng mình ghi · §5 · §6 · §7 tăng phiên bản |
| `P3-13` | §9 — ô cổng *hợp đồng khớp code*: Gate 1g xanh và đã từng đỏ (`scripts/check-api-contract.test.sh`) |
| pha 4 | `openapi.yaml` — sinh type; §3 cách đọc lỗi; §5 không tự tính |

[↑ đầu file](#top)

T-190 (2026-10-14): hợp đồng 0.24.0 thêm tài khoản và phiên theo ADR-109; bỏ đường
`POST /counter-duty`. Cấu hình chạy: `BANHCUON_ORIGIN` là origin chính xác của giao diện
(ví dụ `https://quan.example`, không dấu `/` cuối), bắt buộc khi chạy server. Backend giữ
cookie Secure cả ở máy phát triển; trình duyệt cần HTTPS hoặc môi trường localhost hỗ trợ.

P3A-04 (2026-10-15): `BANHCUON_FILE_DIR` là thư mục kho tệp của hướng dẫn công việc (ADR-107, ADR-114),
bắt buộc khi chạy server; phải tồn tại và ghi được. Sao lưu database **không** chứa tệp — sao lưu thư mục riêng.

SMTP PT-7 đọc `BANHCUON_SMTP_HOST`, `BANHCUON_SMTP_PORT` (mặc định 587),
`BANHCUON_SMTP_FROM`, `BANHCUON_SMTP_USER`, `BANHCUON_SMTP_PASSWORD`.
Dịch vụ phải hỗ trợ STARTTLS. Không cấu hình hoặc gửi lỗi thì log “không gửi được thư”,
yêu cầu vẫn trả 202; mã đã lưu vẫn tính vào hạn mức ba thư mỗi giờ.

Nhận việc ánh xạ: tên/email trùng trả mã riêng; username/email/tên hiển thị sai và liên kết
person không hợp lệ trả invalid_request. Các ràng buộc tài khoản còn lại được giữ bởi
hình giao dịch và mã do server cấp; vi phạm là lỗi nội bộ, không chuyển câu database ra ngoài.

P3A-07 (2026-10-15, phiếu Claude): hợp đồng 0.33.0 thêm `POST /menu-items` và
`PUT /menu-items/{menu_item_id}`. Tạo món kèm danh mục hiện và ít nhất một thành phần
mới (tên, giá nền, số lượng, cờ nhận nhân) trong cùng giao dịch; tên trùng trả mã
riêng, tên rỗng và giá/số lượng sai trả invalid_request. Đổi tên cần reason và có
vết. Đổi danh mục dùng cửa xếp món đã có; không thêm đường sửa giá hay thành phần.
Nhận việc ánh xạ: khoá chính do DB sinh; hai FK thành phần trỏ dòng vừa tạo và
khoá duy nhất cặp món/thành phần dùng ID mới nên giữ internal. Thời điểm tạo do DB cấp.

P3A-08 / T-186 (2026-10-16, phiếu Claude): hợp đồng 0.35.0 thêm `GET /supply-stock`
và `PUT /supply-items/{supply_item_id}/reminder-ratio`, cùng lớp `chu_quan`. Các hình
SupplyItem thêm tỉ lệ, ngày và lượng mua gần nhất, trạng thái tính nhắc và cờ nhắc kiểm tra.
Cùng phép đọc giữ tổng mọi ngày theo I-026, so sánh numeric nghiêm ngặt `<`, không làm tròn.
Tỉ lệ trên dây là chuỗi tỉ phần 0…1, thân ghi tối đa sáu chữ số lẻ (giới hạn kỹ thuật của API),
0.2 biểu diễn 20%; không phải luật quán về độ chính xác. Cửa ghi bắt buộc reason, có vết I-018.
Ràng buộc `supply_item_reminder_ratio_range_check` ánh xạ invalid_request; mặc định 0.2
của migration không giả thành lần nhập có người.

Ba lúc chưa có mốc (**U-102**, đóng 2026-10-19, chủ repo — `master_plan/shop-facts.md` §8.4) giữ nguyên tổng của sổ và trả lần
lượt `no_purchase`, `latest_purchase_zero`, `usage_before_first_purchase`; **T-204** (hợp đồng 0.42.0): hai trạng thái đầu cờ `true`,
trạng thái thứ ba so tỉ lệ như `ready`; cờ thôi `null`.
Cờ dành để POS kiểm tra không cấp cho POS quyền đọc kho: `GET /supply-stock` vẫn chỉ cho chủ quán;
POS đang đứng quầy đọc tên thứ cần kiểm qua `GET /supply-check-reminders` (T-201, ADR-119).

T-199 (2026-10-18, phiếu Claude, ADR-118): hợp đồng 0.36.0 thêm cửa chủ quán
`PUT /daily-minimums/{sale_date}` và nối các mục tổng quan. Hai số bắt buộc là integer dương;
ngày nhận từ path vì chủ quán nhập cho ngày được chọn. Không hạn chế quá khứ/tương lai ngoài
ngày lịch hợp lệ. Upsert cùng hai số, lý do sửa do cửa khai bằng mã cửa; không thêm yêu cầu nhập lý do.
Nhận việc ánh xạ: hai check dương là invalid_request; PK do DB sinh, FK là người đã kiểm quyền,
khoá duy nhất theo ngày được upsert giải quyết nên internal. Người/lúc trên kết quả là lần tạo,
các lần sửa lưu trong record_revision.

Lựa chọn kỹ thuật hẹp cần Claude duyệt: ngày của đơn lấy created_at quy bằng timezone PostgreSQL;
đơn vị bán chưa có việc trạm không được tính đã ra hết ở thiết kế cũ; ADR-125 (T-227) thay bằng phép đếm suất và ngoại lệ thành phần không trạm. Tiền của đơn vị gồm tổng dòng gốc và con,
bao gồm phụ thu con; không tính việc nước chấm cấp đơn vào đơn vị vì không trỏ dòng đơn.
Thiếu món gom theo ID món/combo gốc và tên đã chụp;
phạm vi đơn sống dùng đúng điều kiện DocGom. Phần có bàn và không bàn phân biệt bằng group
in_store/online trên từng hàng, không đổi khoá thành phần và nhân.

Claude sửa thiết kế ở vòng duyệt 1 (2026-10-18, T-199): tiến độ bánh và số đặt/đã ra
của thiếu món đếm đơn vị `(order_line_component_id, position)`, không đếm số trạm.
Một đơn vị đã ra khi mọi việc trạm của nó served; bánh chỉ lấy thành phần chụp takes_filling.
Việc nước chấm cấp đơn không có thành phần vẫn là một việc/một đơn vị; không gán nó
cho món hay combo vì không trỏ dòng đơn. Điều kiện da_ra của tiền tạm tính giữ nguyên.


T-201 (2026-10-19, phiếu Claude): hợp đồng 0.37.0 thêm `GET /supply-check-reminders`,
lớp `quay_hoac_chu_quan` theo ADR-119. Phản hồi gồm `read_at` từ `now()` của database và
`items` (rỗng là `[]`), mỗi thứ chỉ có `supply_item_id`, `name`, `purchase_unit`.
Lọc `reminder_status=ready` và `check_reminder=true` từ cùng phép đọc kho; không chép phép
so sánh, không trả con số hay sổ ngày, không quyết ba ca của U-102. Không thêm cửa ghi hay
đường đẩy: màn quầy đọc lại khi nhận `hello`/`changed` từ `GET /counter/events` và theo
chu kỳ kéo sẵn có (ADR-097). `GET /supply-stock` vẫn chỉ lớp `chu_quan`.


T-200 (2026-10-19, phiếu Claude): tăng MINOR 0.37.0 → 0.38.0; mỗi phần tử
`shortages.supplies.items` của `GET /owner-overview` nay là một dòng của
`GET /supply-stock` (schema SupplyItem), không mang sổ ngày `entries`.
Đọc một lần bằng `nguyenlieu.Doc`, giữ nguyên tổng nhập, tổng dùng, hiệu số
và các trường nhắc kiểm tra; không đọc chi tiết từng nguyên liệu. Sinh lại type FE.


P3A-10 (2026-10-19, phiếu Claude, ADR-120): hợp đồng 0.39.0 thêm
`GET /sale-days/{sale_date}/summary`, lớp `chu_quan`. Ngày nhận từ path để chủ quán chọn
ngày tổng kết; kiểm hình trước quyền. Bốn mục gồm doanh thu theo I-014, món bán chạy,
nhắc kiểm tra nguyên liệu hiện tại và số thao tác của từng người, không chấm điểm.
Riêng `total_vnd` là hiệu doanh thu và hoàn trong ngày nên được âm, dùng schema số nguyên
có dấu thay vì MoneyVnd. `ket.DocTrangThaiNgay` tái dùng phép đọc dấu và sổ giấy,
không cần số đếm két; chưa có dấu vẫn trả null và số lượt giấy còn chờ đúng.
Doanh thu, món và staff cùng một giao dịch; két và nguyên liệu đọc riêng như tổng quan,
không hứa ảnh nguyên tử xuyên nguồn. Không cửa ghi mới; sinh lại type FE.


T-197 (2026-10-19, Claude Code, ADR-121): hợp đồng 0.40.0 thêm cửa ghi
`POST /workers-present-declarations` lớp `quay` và đường đọc `GET /workers-present` lớp
`quay_hoac_chu_quan`. Mỗi lần khai một dòng, không sửa lần cũ; con số hiện hành là lần mới
nhất của ngày bán hiện tại, không lấy ngày trước. `GET /owner-overview` nay trả
`workers_present` có số khi đã khai và `shortages.workers` có `short` · `missing_workers` khi
có cả lần khai lẫn `minimum_workers`; hai schema mới thay `OverviewUnavailable` ở hai mục ấy,
vẫn giữ nhánh *chưa có*. Ánh xạ ba ràng buộc của `workers_present_declaration`; sinh lại type FE.


T-225 (2026-10-21, phiếu Claude, ADR-124): tăng MINOR 0.47.0 → 0.48.0,
thêm `GET /service-board` lớp `quay_hoac_chu_quan` và các schema của trang Vận hành.
Ngày bán do backend quy như tổng quan, không nhận ngày từ người gọi. Tiền đơn dùng
`phien.TongTien`; tiền đã ra dùng đoạn tạm tính chung với tổng quan. Lịch sử đọc vết
made → served trong ngày bán, kể cả phiên đã đóng. Không cửa ghi, migration hay
ánh xạ ràng buộc mới; giữ unauthenticated và not_on_counter_duty. Sinh lại type FE.

**T-248 — 2026-10-24, chủ repo cho phép mở rộng Khoản chi:** hợp đồng 0.51.0 thêm khoản con, đổi tên và xoá mềm có lý do. DELETE có body `ExpenseReason`, không xoá cứng. Loại/khoản con còn dữ liệu chưa xoá bị chặn trên mọi ngày; xoá khoản chặn cả ngày tiền riêng đã đối soát. GET trả tổng chung, theo mục/khoản con và ngày gần nhất từ backend, chỉ tính khoản chưa xoá. Khoản cũ không có khoản con vẫn hợp lệ. Nguồn tiền loại giữ bất biến, tên đã dùng không tái sử dụng sau xoá.
T-264 (2026-10-27, phiếu Claude, ADR-131): hợp đồng 0.52.0 chuyển đăng nhập người làm sang identifier, password, tai_quay; đăng ký nhận display_name, phone/email, password. Sai dạng identifier trả identifier_invalid; không có tài khoản hoặc sai mật khẩu trả login_failed. Thêm chín đường khách với cookie banhcuon_khach tách khỏi cookie người làm. Đơn web gắn khách khi phiên còn hiệu lực, còn lại vẫn ẩn danh. Riêng lịch sử khách dùng before_id và limit theo khuôn Claude chốt; không áp sang cửa khác.

T-270 (2026-10-29, phiếu Claude, ADR-133): 0.53.0 → 0.54.0. Thêm xác nhận công khai và gửi lại lớp khách,
CustomerProfile luôn trả pending_email nullable. Gửi lại trả 202 CustomerOK theo khuôn yêu cầu đặt lại.
Ba mã verification_invalid (400), no_pending_email (409), verification_rate_limited (429).
Nhận việc: ràng buộc Gmail chờ và email trên mã là internal vì đã chuẩn hoá trước khi ghi; khoá chính,
FK, băm, thời hạn do server cấp; dùng một lần đã khoá tài khoản và đọc lại mã trước khi sửa. Các ràng buộc
ấy là internal; xung đột customer_account_email_key vẫn email_taken. Tên chặn đường lùi chỉ ở down, không thuộc bảng ánh xạ mà Gate 1g đọc từ up (cùng khuôn lát trước).

CHAT-12 (2026-11-03, Claude, ADR-137): 0.55.0 → 0.56.0. Bảng chỉ thêm `station_message` (bước 42) đưa mười tên
ràng buộc vào `x-constraint-errors`: khoá chính `internal`, chín tên còn lại `unreviewed` vì chưa cửa nào ghi tin.
CHAT-13 dựng bốn cửa của ADR-137 điểm 5 thì xét từng tên — người nhận lạ thành `message_recipient_invalid`, mã gửi
trùng là đường gửi lại an toàn của điểm 6. Không đường gọi hay mã mới.

CHAT-13 (2026-11-04, Codex thi công theo phiếu Claude, ADR-137 điểm 4 · 5 · 6 · 7): 0.56.0 → 0.57.0.
Thêm bốn đường station-messages, hai mã message_recipient_invalid (422) và station_message_not_found (404).
Hai cửa công khai kiểm quyền rồi gọi hoptin/ghi trong cùng giao dịch; cửa nội bộ là chủ duy nhất của INSERT,
Claude chốt theo khuôn ADR-097 ngày 2026-11-04. Không thêm SSE, tín hiệu qua authz.RunAs sau COMMIT.
Nhận việc: các tên station_message là internal vì hình, người nhận hoạt động và khác người gửi, bàn và
quyền đọc tin trả lời đã được kiểm trước khi ghi; người gửi lấy từ giao dịch, id do database sinh.
Riêng station_message_submission_code_key ánh xạ submission_code_conflict; tranh chấp chạy lại toàn bộ
giao dịch tối đa bốn lần. Sau quyền, cùng người và dấu so người nhận, work_code, body từng byte,
dining_table_id và reply_to_message_id (vắng tương đương null): cùng nội dung trả 200 tin cũ, khác nội dung
hoặc người gửi trả 409 không lộ tin cũ. Tạo mới trả 201. Đọc id DESC, before_id loại trừ, limit 1–50 mặc định
20, lấy thêm một tin để xác định next_before_id; read_at là now() database, chu kỳ theo realtime.PollIntervalSeconds.

CHAT-30 (2026-11-04, Claude, ADR-138): 0.57.0 → 0.58.0. Bảng `leave_notice` (bước 43) và trigger chặn ngày nghỉ trên
`attendance_day` đưa mười lăm tên ràng buộc vào `x-constraint-errors`: khoá chính `internal`, mười bốn tên còn lại
`unreviewed` vì chưa cửa nào ghi báo nghỉ hay tick ô. CHAT-31 dựng các cửa của ADR-138 điểm 6 thì xét từng tên. Không đường
gọi hay mã mới.

CHAT-31 (2026-11-04, Codex thi công theo phiếu Claude, ADR-138 điểm 3 · 6): 0.58.0 → 0.59.0.
Thêm năm đường leave-notices, ba cửa ghi chỉ bảng leave_notice, năm mã mới theo ErrorCode.
Người nghỉ mặc định actor_person_id() từ phiên, INSERT không chỉ định person_id; không ghi hộ.
Xét hình → quyền → dấu gửi lại → luật → ghi. Dấu duy nhất theo người; cùng dấu và ngày trả 200 dòng
hiện tại kể cả đã huỷ hoặc ngày đã qua, khác ngày trả submission_code_conflict. Tạo mới trả 201.
Tranh chấp leave_notice_person_submission_code_key hoặc leave_notice_one_live_per_person_day_key
chạy lại cả giao dịch từ quyền tối đa bốn lần, tra dấu trước luật ngày.
Huỷ/đã biết khoá dòng trước khi xét dấu; đã có dấu trả dòng hiện tại, không UPDATE hay thêm vết.
Lý do vết cố định baonghi/huy hoặc baonghi/da_biet, người vết lấy từ phiên; không nhận thân.

Nhận việc ánh xạ: leave_notice_not_past_check → leave_date_in_past;
leave_notice_one_live_per_person_day_key → leave_notice_day_taken;
leave_notice_attendance_ticked_check → leave_day_attendance_ticked;
leave_notice_cancel_allowed_check → leave_notice_cancel_closed;
leave_notice_person_submission_code_key → submission_code_conflict.
Các dòng internal đã xét:
- leave_notice_pkey: id do database sinh, không nhận từ người gọi.
- leave_notice_person_fkey: người nghỉ lấy từ phiên đã kiểm, không nhận person_id.
- leave_notice_acknowledged_by_person_fkey: người ghi đã biết lấy từ phiên đã kiểm.
- leave_notice_cancelled_by_person_fkey: người huỷ lấy từ phiên đã kiểm.
- leave_notice_acknowledged_pair_check: câu UPDATE đặt cả mốc và người; INSERT bỏ cả đôi.
- leave_notice_cancelled_pair_check: câu UPDATE đặt cả mốc và người; INSERT bỏ cả đôi.
- leave_notice_stamps_once_check: không sửa thông tin gốc; khoá dòng rồi bỏ qua UPDATE khi đã có dấu.
- leave_notice_acknowledged_by_owner_check: lớp chu_quan được kiểm trước khi tìm dòng và ghi dấu.
- leave_notice_submission_code_check: SubmissionCode đã kiểm đúng hình trước quyền.
attendance_day_on_leave_check giữ unreviewed vì chưa có cửa tick ô.

Đọc của tôi id DESC, before_id loại trừ, limit 1–50 mặc định 20, lấy thêm một dòng để xác định
next_before_id; đọc chủ quán theo [from, to], cách tối đa 92 ngày, leave_date ASC rồi id ASC.
Cả hai kể cả đã huỷ, read_at là now() database. notice_kind suy từ ngày lịch Việt Nam của created_at;
can_cancel tính theo người đọc và ngày lịch Việt Nam trong SQL. Không thêm SSE, dùng authz.RunAs hiện có.

T-237 (2026-11-04, Codex thi công theo phiếu Claude): 0.59.0 → 0.60.0.
`GET /menu` thêm `MenuItem.menu_category_id` luôn có mặt, nullable: null khi chưa xếp hoặc danh mục đã ẩn.
`Menu.categories` bắt buộc, có thể rỗng, dùng `MenuSaleCategory` gồm `menu_category_id`, `name` và không nhận
trường khác; chỉ danh mục chưa ẩn có món trong `items`, theo tên (collation của cột) rồi id.
Giữ thứ tự và nội dung cũ của items, combos; không đổi cửa ghi hay `POST /price-quotes`. Sinh lại type FE.
