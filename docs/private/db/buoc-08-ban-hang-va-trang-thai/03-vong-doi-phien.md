# S6a — Vòng đời phiên bàn

Phiên có bốn mã trạng thái; trạng thái của bàn được đọc từ chi tiết.

Có hai nguồn, và bạn nên tách chúng ra khi đọc. **Tập giá trị** của cột lấy từ
`table_session_status_check` trong [migration
lõi](../../../../db/migrations/20260927120000_ban_hang_loi.up.sql). **Mũi tên chuyển** lấy
từ bảng chuyển tiếp đóng ở [vòng đời nghiệp vụ
§5.3](../../../product/0-ba/ban-hang/05-vong-doi.md). Bất biến **I-016** trỏ tới bảng ấy.
Việc ghép mã tiếng Anh với tên tiếng Việt nằm ở [lát bán hàng
§4](../../../product/2-db/02-luoc-do-ban-hang.md). `CHECK` chỉ chặn một giá trị lạ. Nó
**không** biết cặp chuyển nào hợp lệ, nên đừng coi thứ tự các chữ trong `CHECK` là một
luồng. Hai trạng thái của **cái bàn** (*Bàn cần dọn*, *Trống*) không có mã trong cột
này. Chúng được đọc ra từ chi tiết (**I-003**), nên sơ đồ không vẽ chúng.

![S6a — Vòng đời phiên bàn](hinh/02-s6a-vong-doi-phien.svg)

```mermaid
stateDiagram-v2
    [*] --> open : lượt gọi đầu tiên ở bàn trống
    open --> serving : đơn đầu tiên được xác nhận, việc xuống bếp
    serving --> awaiting_payment : quầy tính tổng cả phiên, ra hoá đơn
    awaiting_payment --> serving : khách gọi thêm
    awaiting_payment --> closed : đã nhận tiền hoặc cho nợ, quầy đóng phiên
    closed --> [*]
    note right of closed
        Ca từ chối: xem 05-vong-doi.md mục 5.6
        Lời luật I-016 ở quality/invariants.md
        is_closed là cột sinh từ status
    end note
    note left of open
        Mã open serving awaiting_payment closed
        Tập mã từ table_session_status_check
        Mũi tên từ 05-vong-doi.md mục 5.3
    end note
```


Câu hỏi tự kiểm: ghép thêm một bàn trống vào phiên đang `serving` thì
`table_session.status` đổi thành gì? Gợi ý: đọc dòng *ghép* của §5.3, rồi tìm xem dòng
ấy ghi vào bảng nào (`table_session_member`).

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 487–524.

## Tự kiểm và gợi ý

Ghép bàn vào phiên serving có làm phiên đổi trạng thái không?

**Gợi ý trả lời.** Không. Phiên giữ serving; dòng ghép thuộc table_session_member. Bàn cần dọn và trống không phải mã table_session.status.
