# Bước 17 — Bản đồ schema và cách thêm bảng

## Câu hỏi của bước

Hôm nay thêm một bảng thì phải chuẩn bị và chứng minh những gì?

## Vì sao cần

Bản đồ toàn schema giúp lần qua các lát sau khi đã hiểu từng nhóm. Công thức thêm bảng bắt đầu từ câu hỏi cần đọc lại và điều sai cần chặn. Bài tập giúp tự phân biệt bằng chứng thật với hình vẽ có vẻ hợp lý.

## Hình tổng

![Cái nhìn tổng của bước 17: Bản đồ schema và cách thêm bảng](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    question["Câu hỏi cần đọc lại và trạng thái sai"] --> owner["Tìm YC, I và tầng bảo vệ"]
    owner -->|"Chưa đủ lời luật hoặc quyền quyết"| ask["Gửi người quyết định<br/>Chưa dựng phần phụ thuộc"]
    owner -->|"Đủ đầu vào"| design["Thiết kế khóa, kiểu, giao dịch và vết"]
    design --> review["Duyệt trong task thay đổi DB"]
    review --> migration["Migration mới và đường lùi có điều kiện"]
    migration --> evidence["Test, proof, query và scenario phù hợp"]
    evidence --> docs["Cập nhật owner và đường trỏ trong scope"]
    docs --> checks["So tên, db-check, reconcile, gate<br/>Đọc cả NOTE và SKIP"]
    checks --> handoff["Diff cùng bằng chứng để duyệt"]
```

Đi từ câu hỏi tới owner trước khi thiết kế. Nhánh thiếu lời luật dừng để người có quyền quyết; nhánh đủ đầu vào đi qua duyệt, migration và bằng chứng trước khi bàn giao.

## Ý chính

- [S4 — Bản đồ toàn schema](01-ban-do-schema.md): Bản đồ chọn các khóa ngoại chính để nối mọi bảng nghiệp vụ tại nền nguồn.

- [Công thức chuẩn bị một bảng mới](02-them-bang.md): Chỉ chọn bảng mới sau khi biết câu hỏi, lịch sử riêng và trạng thái sai cần chặn.

- [S8 — Đi từ câu hỏi tới bằng chứng](03-cong-them-bang.md): Mỗi cổng chấm một phạm vi; đọc cả NOTE và SKIP trước khi bàn giao.

- [Những lỗi dễ mắc và chỗ chặn](04-loi-hay-gap.md): Mỗi lỗi cần lần tới đúng owner và phép kiểm, không sửa cho hết thông báo một cách máy móc.

- [Bài tập 1–3 — Phụ thuộc, bản chụp và vết](05-bai-tap-nen.md): Ba bài đầu thử khả năng phân biệt lịch công việc, kiểm cuối giao dịch và giới hạn đối chiếu.

- [Bài tập 4–6 — Mục đích dữ liệu và hồ sơ đổi](06-bai-tap-mo-rong.md): Ba bài cuối yêu cầu chọn cách lưu theo mục đích và giữ đúng ranh giới giao dịch.

## Đọc tiếp

1. [S4 — Bản đồ toàn schema](01-ban-do-schema.md)
2. [Công thức chuẩn bị một bảng mới](02-them-bang.md)
3. [S8 — Đi từ câu hỏi tới bằng chứng](03-cong-them-bang.md)
4. [Những lỗi dễ mắc và chỗ chặn](04-loi-hay-gap.md)
5. [Bài tập 1–3 — Phụ thuộc, bản chụp và vết](05-bai-tap-nen.md)
6. [Bài tập 4–6 — Mục đích dữ liệu và hồ sơ đổi](06-bai-tap-mo-rong.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Các lát thêm sau](../buoc-16-cac-lat-them-sau/00-tong-quan.md).
