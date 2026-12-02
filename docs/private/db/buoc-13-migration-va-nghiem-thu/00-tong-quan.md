# Bước 13 — Migration và nghiệm thu cả lược đồ

## Câu hỏi của bước

Làm sao dựng, lùi và chứng minh các lát chạy cùng nhau?

## Vì sao cần

Một bảng riêng đúng chưa chứng minh cả buổi bán ghi và đọc lại được. Cần nối migration, mồi, đối chiếu và scenario thành chuỗi bằng chứng. Rà ranh giới và đường trỏ giúp pha sau dùng đúng đầu ra.

## Hình tổng

![Cái nhìn tổng của bước 13: Migration và nghiệm thu cả lược đồ](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    slices["Năm lát lõi"] --> migration["P2-09<br/>Migration và kiểm đường lùi"]
    core["Bán hàng lõi và menu"] --> seed["P2-10<br/>Mồi đọc từ nguồn quán"]
    slices --> reconcile["P2-11<br/>Query và proof lỗi cài"]
    seed --> reconcile
    migration --> scenario["P2-13<br/>Scenario COMMIT rồi đọc ở kết nối khác"]
    seed --> scenario
    reconcile --> scenario
    scenario --> gate["Chấm cổng bằng output thật"]
    gate --> boundary["P2-14<br/>Rà ranh giới và đường trỏ"]
```

Các lát cung cấp nền cho kiểm migration và đối chiếu; mồi đọc từ nguồn quán. Scenario ghi rồi đọc lại ở kết nối khác trước khi chấm cổng và rà đường trỏ.

## Ý chính

- [P2-09 — Đường tới và đường lùi](01-duong-lui.md): Đường lùi chỉ gỡ chỗ còn đủ điều kiện; dirty không mô tả schema thực tế. [S7 — Thứ tự các file migration](02-dong-thoi-gian.md): Mốc số đầu tên file quyết định thứ tự áp, còn nhóm trong hình chỉ giúp đọc.

- [S9 — Xử lý dirty và dựng lại](03-dirty-va-dung-lai.md): Đọc lỗi và schema thật trước khi chỉnh dấu migration rồi chọn lệnh tiếp theo.

- [P2-10 — Dữ liệu mồi từ nguồn](04-du-lieu-moi.md): Dữ liệu mồi đọc owner lúc chạy để không tạo một bản dữ kiện riêng.

- [P2-11 — Query phải từng biết báo lỗi](05-doi-chieu.md): Đối chiếu tìm tập sai; proof chứng minh đúng query biết phát hiện lỗi cài.

- [P2-13 — Diễn và đọc lại](06-dien-buoi-ban.md): Scenario ghi qua nhiều giao dịch rồi đọc ở kết nối khác để chấm yêu cầu.

- [P2-14 — Rà đầu ra và đường trỏ](07-ra-ranh-gioi.md): Đầu ra phải dẫn người đọc tới đúng owner và không quyết hộ pha sau.

## Đọc tiếp

1. [P2-09 — Đường tới và đường lùi](01-duong-lui.md)
2. [S7 — Thứ tự các file migration](02-dong-thoi-gian.md)
3. [S9 — Xử lý dirty và dựng lại](03-dirty-va-dung-lai.md)
4. [P2-10 — Dữ liệu mồi từ nguồn](04-du-lieu-moi.md)
5. [P2-11 — Query phải từng biết báo lỗi](05-doi-chieu.md)
6. [P2-13 — Diễn và đọc lại](06-dien-buoi-ban.md)
7. [P2-14 — Rà đầu ra và đường trỏ](07-ra-ranh-gioi.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Người, thời điểm và vết sửa](../buoc-12-nguoi-thoi-diem-va-vet/00-tong-quan.md) · [Bước sau: Quản trị: sổ lượng, người và khoản chi](../buoc-14-quan-tri-so-ngay/00-tong-quan.md).
