# S6b — Vòng đời đơn

CHECK giữ tập mã đơn, còn bảng vòng đời mới quy định cặp chuyển hợp lệ.

Cách đọc này cũng áp cho `sales_order_status_check`: tập mã lấy từ migration, còn mũi
tên lấy từ [vòng đời nghiệp vụ §5.2](../../../product/0-ba/ban-hang/05-vong-doi.md). Test
[i016_status_outside_lifecycle.sql](../../../../db/tests/i016_status_outside_lifecycle.sql)
cho thấy database từ chối một mã **ngoài tập**. Với chuyển tiếp **ngoài bảng**, đọc lời
luật **I-016** ở [bất biến](../../../../quality/invariants.md), rồi tra tầng bảo vệ trong
[thiết kế hệ thống §3](../../../product/1-system-design/03-bao-ve-invariant.md).

![S6b — Vòng đời đơn](hinh/03-s6b-vong-doi-don.svg)

```mermaid
stateDiagram-v2
    [*] --> new : khách gửi, hoặc quầy nhập xong
    new --> pending_confirmation : kênh phải duyệt
    new --> confirmed : kênh không phải duyệt
    pending_confirmation --> confirmed : duyệt đơn
    pending_confirmation --> cancelled : từ chối đơn
    confirmed --> in_progress : nổ đơn thành việc của từng trạm
    confirmed --> cancelled : quầy huỷ
    in_progress --> completed : mọi việc trạm đã tới tay khách
    in_progress --> delivering : đơn giao tận nơi rời quán
    in_progress --> cancelled : quầy huỷ
    delivering --> completed : giao xong và thu tiền
    completed --> cancelled : quầy huỷ đơn đã xong
    completed --> [*]
    cancelled --> [*]
    note right of pending_confirmation
        Kênh nào phải duyệt là dữ kiện quán
        Xem shop-facts.md mục 6.2, bài này không chép
    end note
    note left of new
        Tập mã từ sales_order_status_check
        Mũi tên từ 05-vong-doi.md mục 5.2
    end note
```


Câu hỏi tự kiểm: vì sao có mũi tên `completed → cancelled` mà không có `cancelled →
confirmed`? Gợi ý: đọc phần *Why* của **I-016** trong
[quality/invariants.md](../../../../quality/invariants.md) và xem lịch sử bảng §5.2 đã thêm
dòng nào, khi nào.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 525–564.

## Tự kiểm và gợi ý

Vì sao có completed sang cancelled mà không có chiều từ cancelled sang confirmed?

**Gợi ý trả lời.** Bảng vòng đời cho quầy hủy đơn đã xong và không cho phục hồi đơn hủy bằng chuyển ngược. Tập mã hợp lệ không tự tạo quyền chuyển.
