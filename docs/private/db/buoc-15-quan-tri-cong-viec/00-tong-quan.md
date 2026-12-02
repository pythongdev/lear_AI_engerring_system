# Bước 15 — Quản trị: công việc, menu và tài khoản

## Câu hỏi của bước

Các lát giao việc, đào tạo, combo và tài khoản nối vào đâu?

## Vì sao cần

Các nhóm này dùng lại người và những đối tượng đã có. Hướng dẫn gắn vào việc giao; danh mục và combo tham chiếu món. Tài khoản có điều kiện gắn người, nên một khóa ngoại không có nghĩa luôn có người được gắn.

## Hình tổng

![Cái nhìn tổng của bước 15: Quản trị: công việc, menu và tài khoản](hinh/00-tong-quan.svg)

```mermaid
flowchart LR
    subgraph work["Việc và đào tạo"]
        task["assigned_task"] --> mark["assigned_task_mark"]
        task --> guide["assigned_task_guide"]
        person["person"] -->|"Người nhận hoặc người ghi"| task
        person --> training["training_record"]
    end
    subgraph access["Tài khoản và ca quầy"]
        account["account"] -->|"Có thể gắn theo điều kiện"| person
        account --> session["login_session"]
        session -->|"Có thể gắn"| duty["counter_duty"]
    end
    subgraph menu["Cấu tạo combo"]
        combo["menu_combo"] --> item["menu_combo_item"]
        item --> dish["menu_item"]
    end
```

Ba cụm lần theo việc cùng hướng dẫn, tài khoản cùng ca quầy và cấu tạo combo. Chúng giữ các quan hệ riêng, không gộp thành một luồng nghiệp vụ duy nhất.

## Ý chính

- [S3k — Việc giao và lần đánh dấu](01-giao-viec.md): Nội dung việc và các lần đánh dấu được giữ ở hai bảng liên quan.

- [S3l — Hướng dẫn và ghi nhận đào tạo](02-dao-tao.md): Hướng dẫn gắn một việc, còn ghi nhận đào tạo gắn người được đào tạo.

- [S3m — Danh mục và combo](03-danh-muc-combo.md): Danh mục, cấu tạo combo và phụ thu riêng có các bảng nối riêng.

- [S3n — Tài khoản của người làm](04-tai-khoan.md): Tài khoản, mật khẩu, phiên đăng nhập và mã đặt lại là các bản ghi khác nhau.

## Đọc tiếp

1. [S3k — Việc giao và lần đánh dấu](01-giao-viec.md)
2. [S3l — Hướng dẫn và ghi nhận đào tạo](02-dao-tao.md)
3. [S3m — Danh mục và combo](03-danh-muc-combo.md)
4. [S3n — Tài khoản của người làm](04-tai-khoan.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Quản trị: sổ lượng, người và khoản chi](../buoc-14-quan-tri-so-ngay/00-tong-quan.md) · [Bước sau: Các lát thêm sau](../buoc-16-cac-lat-them-sau/00-tong-quan.md).
