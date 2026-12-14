---
name: fe-nhat-quan
description: Quy trình và checklist giữ logic, giao diện FE nhất quán theo owner của repo. Claude và Codex phải dùng trước mọi thay đổi dưới fe/ hoặc docs/product/4-fe/thiet_ke/, khi tạo trang/màn mới, và khi rà một trang FE.
---

# FE nhất quán

Skill chỉ đường tới owner, không sở hữu fact và không thay phiếu giao việc.
Đọc `CLAUDE.md` §2, §4, §7.4 để biết nguồn sự thật, nơi chuyển câu hỏi và quyền của người thi công.
Owner im lặng, hai owner nói khác nhau, hay code hiện có khác owner ⇒ **dừng phần liên quan và hỏi người lead**, không tự chọn bên nào.
Trong lượt rà chỉ đọc, ghi chỗ lệch để lead xử lý rồi tiếp tục kiểm các phần độc lập; không tự sửa owner hoặc code.
`docs/product/4-fe/thiet_ke/styke/style.md` là **đề xuất**, theo banner đầu file; khi lệch thì thua `docs/product/4-fe/01-khung-fe.md` và ADR trong `docs/decisions.md`, không dùng mockup để sửa luật.

## Trước khi sửa

Đọc theo thứ tự, chỉ mở phần liên quan tới màn; thiếu dòng cần thiết thì chuyển lead, không suy từ màn bên cạnh:

1. Xác định route và nhóm người dùng ở `docs/product/4-fe/01-khung-fe.md` §1; đọc dòng của màn và layout ở §2, gồm đường đọc, đường ghi, lúc đọc lại và mất kết nối.
2. Theo các đường gọi ấy tới `docs/product/3-be/openapi.yaml`: phương thức dưới `paths`, tham số, `requestBody`, `responses`, schema được tham chiếu và `ErrorCode`. Cách đọc: `docs/product/3-be/01-hop-dong-api.md` §2–§3, §5–§6, §8–§9; không suy hợp đồng từ code hay dữ liệu minh hoạ.
3. Đọc `docs/product/3-be/02-vai-va-quyen.md` §1–§3: luật đọc quyền, lớp quyền và dòng cửa tương ứng trong ma trận. File này sở hữu cách backend kiểm quyền, không phải nơi FE tự quyết quyền.
4. Tìm bản thiết kế tĩnh của trang trong `docs/product/4-fe/thiet_ke/` nếu có, theo đường dẫn ở dòng route. Đọc banner và phần liên quan của `docs/product/4-fe/thiet_ke/styke/style.md` §1–§2, §5–§8; phân biệt đề xuất với hợp đồng, ghi rõ nếu chưa có mẫu.
5. Đọc `docs/product/4-fe/01-khung-fe.md` §4, phần *Ba tầng và chiều import* và các dòng component liên quan, để tìm chỗ dùng lại trước khi tạo mới.
6. Đối chiếu `docs/product/4-fe/01-khung-fe.md` §3.1–§3.3 và §6; đọc `docs/decisions.md` ADR-100, ADR-101 điểm 3, ADR-102 cùng phần sửa đổi. Dùng `grep -n '^### ADR-10[0-2]' docs/decisions.md` để tới mục, không đọc cả file.

Khuôn để đối chiếu, không phải owner thay thế:
- `fe/src/app/chu-quan/_components/du-lieu-menu-gia.ts` — đường gọi, khoá, dịch lỗi và đọc lại.
- `fe/src/app/chu-quan/_components/menu-gia.tsx` và `fe/src/app/chu-quan/_components/hop-thoai-sua-co-ly-do.tsx` — trạng thái màn và form.
- `fe/src/app/chu-quan/menu-gia/menu-gia.test.tsx` — test hợp đồng, gửi trùng, focus và đọc lại.
- `fe/src/app/globals.css` (`:root`, `.dark`, `@theme`) và `fe/src/lib/giao-dien.ts` (`khoiTaoGiaoDien`, `doiGiaoDien`) — token và cơ chế sáng/tối đang có; không chép bảng giá trị sang skill.

## Checklist thống nhất

Mỗi mục ghi đạt, lệch, chưa kiểm hoặc không áp dụng kèm lý do và bằng chứng.
**Máy chặn** chỉ có nghĩa trong phạm vi phép kiểm được nêu: `scripts/check-fe-rules.sh` header *ĐỎ KHI NÀO* / *KHÔNG BẮT* là owner giới hạn kiểm tĩnh.
Nhãn **máy chặn (test)** cần tên ca test của màn và output đã chạy; test mẫu không chứng minh màn khác đạt. Chưa có hoặc chưa chạy thì ghi *chưa kiểm*, không coi gate xanh là đủ.
**Mắt người** là đối chiếu owner với code và trạng thái thực tế; test có thể hỗ trợ nhưng không thay phần chưa được kiểm. Săn red flag theo `quality/review-gate.md` Gate 4.

### Logic

| Mục | Câu hỏi kiểm → owner và mục trả lời | Cách kiểm |
|---|---|---|
| L1 — Dữ liệu | Có file dữ liệu riêng, mỗi đường đọc dùng query và khoá bắt đầu bằng tên đường gọi, cùng dữ liệu dùng cùng khoá? → `docs/product/4-fe/01-khung-fe.md` §6 hàng *Dữ liệu*, §2 dòng màn. | **Mắt người** |
| L2 — Lời từ chối | Chữ lỗi đi qua một hàm theo `code`, có `field` thì gắn đúng ô? → `docs/product/4-fe/01-khung-fe.md` §6 hàng *Dữ liệu*, *Sửa có lý do*; `docs/product/3-be/01-hop-dong-api.md` §3. | **Mắt người**; **máy chặn (test)** ca mã lỗi/ô lỗi theo test mẫu |
| L3 — Tiền | Màn chỉ định dạng số backend, không tự cộng, nhân hay suy giá? → `docs/product/4-fe/01-khung-fe.md` §6 hàng *Số tiền*; `docs/product/3-be/01-hop-dong-api.md` §5. | **Máy chặn (check-fe-rules)** mẫu số học; **mắt người** lần nguồn số và các cú pháp lọt |
| L4 — Gửi | Một lần bấm chỉ một lời gọi, có chặn bấm lặp; `no_response` báo chưa rõ kết quả, không gửi lại ngầm; cửa có dấu giữ thân và dấu khi gửi lại? → `docs/product/4-fe/01-khung-fe.md` §6 hàng *Gửi*, §3.1; `docs/product/3-be/01-hop-dong-api.md` §8 và `docs/product/3-be/openapi.yaml` phần `requestBody` của cửa. | **Máy chặn (test)** ca bấm lặp/mất phản hồi; **mắt người** đối chiếu cửa |
| L5 — Sau ghi | Chỉ invalidate rồi đọc lại, không `setQueryData` hay ghi tay cache từ phản hồi/SSE; lỗi đọc lại có phân biệt với lỗi ghi? → `docs/decisions.md` ADR-102 điểm 2–3; `docs/product/4-fe/01-khung-fe.md` §6 hàng *Sau ghi*, §3.3. | **Máy chặn (check-fe-rules)** ghi cache; **máy chặn (test)** số lần đọc lại và lỗi sau lưu; **mắt người** đường gián tiếp |
| L6 — Chỉ báo tải | Lần đầu, đang ghi và đọc lại có bản cũ có đúng chỉ báo riêng? → `docs/product/4-fe/01-khung-fe.md` §6 hàng *Chỉ báo tải*, *Gửi*. | **Máy chặn (test)** lời hứa chưa giải theo test mẫu; **mắt người** hiển thị |
| L7 — Mất kết nối | Có giữ bản cũ, cảnh báo, mốc và cách đọc lại đúng nhóm; có theo luồng/chu kỳ của màn? → `docs/product/4-fe/01-khung-fe.md` §2 dòng màn, §3.3, §6 hàng *Mất kết nối*; `docs/decisions.md` ADR-102 điểm 1. | **Mắt người**; **máy chặn (test)** lỗi đọc lại; thử mất mạng thực tế khi phạm vi cần |
| L8 — Thời gian | Giờ nhập/hiện theo giờ Việt Nam ở dòng màn, mốc gửi đúng hợp đồng và ngày bán lấy từ backend? → `docs/product/4-fe/01-khung-fe.md` §1–§2 dòng màn, §2 đoạn *Ngày bán không suy từ đồng hồ máy*; `docs/product/3-be/01-hop-dong-api.md` §6. | **Mắt người** đối chiếu từng mốc, không coi locale là múi giờ |
| L9 — Vai và quyền | Khung đúng vai, còn quyền bấm và lời từ chối theo cửa backend, không tự cấp quyền từ vai? → `docs/product/3-be/02-vai-va-quyen.md` §1–§3; `docs/product/4-fe/01-khung-fe.md` §3.1 đoạn *Danh tính*, §4 hàng *KhungTheoVai*. | **Mắt người**; **máy chặn (test)** ca từ chối quyền của màn |
| L10 — API và state | Dùng lớp API chung, type sinh từ hợp đồng, ranh giới state/cache và đọc lại đúng owner? → `docs/product/4-fe/01-khung-fe.md` §3.1–§3.3; `docs/decisions.md` ADR-102 điểm 3–4, 6 và phần *Sửa đổi*. | **Máy chặn (check-fe-rules)** cache Next; **mắt người** lời gọi, state và ngoại lệ §2 |

### UI/UX

| Mục | Câu hỏi kiểm → owner và mục trả lời | Cách kiểm |
|---|---|---|
| U1 — Component | Dùng lại đúng ba tầng, chiều import và thời điểm nâng lên dùng chung? → `docs/product/4-fe/01-khung-fe.md` §4 phần *Ba tầng và chiều import*. | **Mắt người** |
| U2 — Primitive | Chỉ dùng primitive shadcn, không tự viết lại hay thêm bộ UI khác? → `docs/decisions.md` ADR-100 điểm 1–3; `docs/product/4-fe/01-khung-fe.md` §4 đoạn *Primitive giao diện*. | **Máy chặn (check-fe-rules)** bộ UI ngoài; **mắt người** primitive viết tay, focus/bàn phím |
| U3 — CSS | CSS riêng có theo khuôn CSS thường với lớp gốc, không CSS module? → `docs/product/4-fe/01-khung-fe.md` §4 hàng *ThucDonKhach*, đoạn CSS và giới hạn Turbopack. Đối chiếu đúng phạm vi khuôn trước khi áp sang màn khác. | **Mắt người** import và selector |
| U4 — Token sáng/tối | Có dùng token đã có thay vì mã màu tự đặt, kiểm cả sáng/tối theo cơ chế hiện hành? → `docs/decisions.md` ADR-102 điểm 5 phần *Theme và token*; `docs/product/4-fe/01-khung-fe.md` §4 hàng *ChuyenGiaoDien*; `docs/product/4-fe/thiet_ke/styke/style.md` banner, §2, §7–§8 (đề xuất). Đối chiếu `fe/src/app/globals.css` và `fe/src/lib/giao-dien.ts` đã nêu trên. | **Máy chặn (check-fe-rules)** mã màu viết thẳng (`ma-mau`; file có dòng ở `scripts/check-fe-rules.ignore` còn nợ, T-450); **mắt người** chọn đúng token và xem cả sáng/tối |
| U5 — Trạng thái | Tải, rỗng, lỗi và thành công có phân biệt đúng dữ liệu, không lấy hành vi demo làm thật? → `docs/product/4-fe/01-khung-fe.md` §2 dòng màn, §6 hàng *Chỉ báo tải*, *Mất kết nối*, *Sau ghi*; `docs/product/4-fe/thiet_ke/styke/style.md` §6 *Trạng thái tương tác và giới hạn mẫu*. | **Mắt người**; **máy chặn (test)** từng trạng thái của màn |
| U6 — Accessibility | Nút sửa có `aria-label` động từ + tên, vùng có nhãn, báo tải/thành công có `role="status"`, lỗi ô có liên kết; hộp thoại nhận/trả focus, điều hướng có `aria-current`? → `docs/product/4-fe/01-khung-fe.md` §6 hàng *Danh sách*, *Sửa có lý do*, *Sau ghi*, *Chỉ báo tải*; §4 hàng *Dialog*, *ThanhDieuHuong*, *ThanhTabKhach*. | **Máy chặn (test)** vai/nhãn/focus theo ca của màn; **mắt người** bàn phím và hiển thị |
| U7 — Điều hướng | Màn dùng `ThanhDieuHuong` chủ quán, `ThanhTabKhach` khách và `KhungTheoVai` đúng phạm vi, có giữ layout chung và mục đang mở? → `docs/product/4-fe/01-khung-fe.md` §1 dòng layout, §4 các hàng mang ba tên ấy. | **Mắt người**; **máy chặn (test)** liên kết/route và mục hiện tại nếu có ca |
| U8 — Bề rộng | Trang khách đối chiếu mẫu điện thoại, chủ quán có vùng làm việc rộng phù hợp, không ép khung điện thoại cho mọi màn? Trang chủ quán ở bề rộng điện thoại có bỏ lề ngoài cho thẻ sát mép, dùng lớp chung thay vì chép tay? → `docs/product/4-fe/01-khung-fe.md` §6 hàng *Bề rộng điện thoại*; `docs/product/4-fe/thiet_ke/styke/style.md` §1, §5, §7 (đề xuất, không quy định kích thước desktop). | **Mắt người** ở 390px và màn rộng: thẻ chạm mép, chữ ngoài thẻ không dính mép, không cuộn ngang; tên dài và vùng cuộn |
| U9 — Nhìn gọn | Trang chủ quán có để việc trước số; có chỉ dùng năm bậc chữ và năm bậc lề; màu báo có kèm chữ, không mã màu viết thẳng; điều khiển chính có cao ≥ 44 px; làm gọn mà không bớt dòng hay khối? → `docs/product/4-fe/01-khung-fe.md` §6 hàng *Nhìn gọn (chủ quán)*; `docs/decisions.md` ADR-152. | **Mắt người** ở 390px theo checklist cuối `docs/product/4-fe/thiet_ke/chu_quan/triet-ly-thiet-ke.html` |

## Chế độ rà soát

1. Chọn trang và lần từ entry dưới `fe/src/app/` tới layout, component, file dữ liệu, CSS và test nó dùng. Thực hiện thứ tự đọc ở *Trước khi sửa*, rồi đi hết các mục Logic và UI/UX; không kết luận chỉ từ kết quả tìm mẫu chữ.
2. Với mỗi lệch, ghi **`file:dòng` — mã mục checklist — hành vi đang có và tình huống gây lệch — owner (đường dẫn + mục/hàng) nói gì — bằng chứng đã đọc/chạy**. Phân biệt lỗi xác nhận được với chỗ thiếu owner; gom các biểu hiện cùng nguyên nhân, không đếm lặp để đủ số.
3. Kiểm dòng §2 của màn trước khi kết luận khác khuôn. Khi code khác owner, dừng phần sửa và chuyển finding cho lead; tiếp tục phần rà độc lập. Chế độ rà chỉ đọc không sửa code, test, task hay owner nếu chưa được giao.
4. Chuyển đúng nơi, qua lead và trong quyền/scope của phiếu (`CLAUDE.md` §4, §7.4): chữ hiện cho khách chưa rõ ⇒ câu hỏi `U-XXX` ở `docs/product/99-unknowns.md`, mục *Đang mở* (nguồn phân loại: `docs/decisions.md` ADR-102 điểm 8, hàng về chữ theo mã); chọn giữa hai thiết kế ⇒ ADR ở `docs/decisions.md`; màn cố ý khác khuôn ⇒ lý do ở dòng §2 của màn trong `docs/product/4-fe/01-khung-fe.md` theo §6; lỗi lặp ⇒ `F-XXX` ở `work/findings.md`. Phiếu chỉ cho báo cáo thì báo để lead ghi, không tự mở rộng scope.
5. Chạy `./scripts/check-fe-rules.sh` cho kiểm tĩnh; chạy test liên quan khi cần bằng chứng hành vi theo `docs/product/4-fe/01-khung-fe.md` §6 hàng *Test viết trước*. Đọc diff theo `quality/review-gate.md` Gate 4; sau thay đổi chạy `./scripts/gate.sh` theo `CLAUDE.md` §5. Báo đúng phần đã chạy, phần chưa kiểm và giới hạn của máy; gate xanh không thay rà mắt người.

## Cập nhật skill khi dự án đổi

| Thay đổi ở đâu | Xem lại dòng nào của skill |
|---|---|
| Đổi số/tên mục §1–§6 hoặc tên hàng §6 của `docs/product/4-fe/01-khung-fe.md` | *Trước khi sửa* bước 1, 5–6; L1–L10, U1–U7; *Chế độ rà soát* bước 1, 3–5: đối chiếu lại số mục, tên hàng và đường trỏ. |
| Thêm/đổi component dùng chung hoặc điều hướng ở `docs/product/4-fe/01-khung-fe.md` §4 | *Trước khi sửa* bước 5; L9, U1–U4, U6–U7: rà tên component, phạm vi dùng lại và câu hỏi kiểm liên quan. |
| ADR mới hoặc phần *Sửa đổi* chạm FE trong `docs/decisions.md`, gồm ADR-100/ADR-101/ADR-102, ADR-152 và ADR FE sau này | *Trước khi sửa* bước 6; L5, L7, L10, U2, U4, U9; *Chế độ rà soát* bước 4; rà toàn checklist để tìm câu hỏi cần đổi/thêm theo ADR. |
| Đổi heading của `docs/product/4-fe/thiet_ke/styke/style.md`, `docs/product/3-be/01-hop-dong-api.md` hoặc `docs/product/3-be/02-vai-va-quyen.md` | *Trước khi sửa* bước 2–4 và các dòng trỏ tới file ấy: L2–L4, L8–L9, U4–U5, U8. |
| Thêm/bỏ luật ở header `scripts/check-fe-rules.sh` | Đoạn giải thích nhãn đầu *Checklist thống nhất* và cột *Cách kiểm*: sửa nhãn *máy chặn*/*mắt người* theo phạm vi máy thực sự bắt. |
| File mẫu khuôn §6 của `docs/product/4-fe/01-khung-fe.md` đổi tên/chuyển chỗ | Danh sách *Khuôn để đối chiếu* và các dòng dựa vào mẫu/test mẫu; cập nhật đường dẫn, không chép nội dung mẫu. |
| Lỗi FE lặp ở `work/findings.md` mà checklist chưa có mục bắt | Mục Logic hoặc UI/UX liên quan: tìm owner trước, rồi đề xuất câu hỏi kiểm để lead quyết. |

Sửa skill **cùng lượt** với thay đổi owner, trong scope của chính task đổi owner, theo `CLAUDE.md` §7.2 *Follow the pointers*: tìm các chỗ trỏ bằng `grep -rn` và sửa đường trỏ bị lệch ngay trong lượt đó.
Skill chỉ thêm **câu hỏi kiểm + owner**, không bao giờ chép giá trị hoặc thêm luật chưa owner nào có. Luật mới phải vào owner trước, skill trỏ sau; thiếu owner thì chuyển lead.
Người lead (Claude, hay chủ repo khi giao Codex việc nhỏ) quyết nội dung skill; người thi công theo phạm vi được giao. Thay đổi chỉ ở skill là **L1**.

Chạy từ gốc repo để liệt kê tham chiếu kèm dòng trong skill, các ADR được nhắc và heading của owner; khi thêm owner mới, bổ sung file ấy vào lệnh:

```bash
skill=.claude/skills/fe-nhat-quan/SKILL.md
grep -noE '§[0-9]+([.][0-9]+)*(–§?[0-9]+([.][0-9]+)*)?|ADR-[0-9]{3,}' "$skill"
grep -oE 'ADR-[0-9]{3,}' "$skill" | sort -u | while IFS= read -r adr; do
  grep -n "^### ${adr}[^0-9]" docs/decisions.md
done
grep -n '^## \|^### ' \
  CLAUDE.md \
  docs/product/4-fe/01-khung-fe.md \
  docs/product/4-fe/thiet_ke/styke/style.md \
  docs/product/3-be/01-hop-dong-api.md \
  docs/product/3-be/02-vai-va-quyen.md
```

Đối chiếu số/tên mục với output, rồi đọc đúng hàng hoặc điểm ADR khi cần; danh sách heading không chứng minh nội dung hàng/điểm còn đúng. Gate 1b chỉ bắt đường dẫn hỏng. Ghi tham chiếu lệch và phần chưa kiểm vào báo cáo; không tự sửa ngoài scope.
