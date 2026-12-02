# Câu hỏi đi trước bảng

Bắt đầu từ thông tin cần đọc lại, rồi mới chọn bảng và cột.

Dành cho một bạn sinh viên dev mới vào dự án, đã biết `SELECT`, `INSERT` và khóa ngoại
nhưng chưa từng thiết kế dữ liệu cho một nghiệp vụ thật. Biên soạn ngày **2026-11-30**,
dựa trên nền commit **`bee52dc`**.

**Bài này không sở hữu fact, lệch thì owner thắng.** Tên bảng, cột, kiểu và ràng buộc
thuộc [db/migrations/](../../../../db/migrations/); ý định và lý do thuộc
[docs/product/2-db/](../../../product/2-db/); lời bất biến thuộc
[quality/invariants.md](../../../../quality/invariants.md). Các sơ đồ dưới đây là bản đọc
để học tại nền commit trên, không phải chỗ sửa schema hay chốt luật. Dữ kiện quán vẫn ở
[shop-facts.md](../../../../master_plan/shop-facts.md).

[Bài nhập môn database](../nhap-mon-database.md) giúp bạn biết **schema có gì**. Bài thiết
kế hỏi: **vì sao phải thiết kế theo thứ tự ấy, mỗi bước để lại bằng chứng gì, và hôm nay
thêm một bảng thì phải đi qua những đâu**. Không cần thuộc mọi bảng. Theo một yêu cầu
tới migration, test và phép đối chiếu của nó.

## 1. Bức tranh lớn: câu hỏi của quán đi trước hình bảng

Nhiều bảng chưa chứng minh đọc lại được một lần thu hay biết ai sửa dữ liệu. Vì vậy,
repo bắt đầu từ dữ kiện và luồng công việc, sau đó viết yêu cầu dữ liệu và những điều
cần được bảo vệ. Khi tới pha 2, người thiết kế đã có đề bài và cách chấm, thay vì tự
đoán luật từ tên màn hình. Cách chia pha có nguồn ở **ADR-035**, còn kế hoạch pha 2 ở
**ADR-049**, cùng trong [sổ quyết định](../../../decisions.md).

Ví dụ, hãy mở **YC-08** ở [yêu cầu dữ liệu pha
1](../../../product/1-system-design/04-yeu-cau-du-lieu.md), rồi đối chiếu `bill.booked_at`,
`bill.created_at` và `paper_ledger` trong [lát người và
vết](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Câu hỏi đọc lại lịch sử dẫn tới các
mốc riêng trong schema. Nếu chỉ giữ một cột ngày chung, về sau sẽ thiếu dữ liệu để phân
biệt hai mốc.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1–36.

## Tự kiểm và gợi ý

Một cột ngày chung có đủ cho lượt bán nhập lại từ giấy không?

**Gợi ý trả lời.** Không. Ví dụ YC-08 cần đọc riêng thời điểm nghiệp vụ và thời điểm nhập vào máy.
