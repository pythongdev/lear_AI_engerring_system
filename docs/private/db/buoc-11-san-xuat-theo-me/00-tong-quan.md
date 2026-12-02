# Bước 11 — Sản xuất theo mẻ

## Câu hỏi của bước

Một mẻ phục vụ nhiều đơn mà vẫn lần về từng phần bằng cách nào?

## Vì sao cần

Nhu cầu món và mẻ làm thực tế không có quan hệ một đơn một mẻ. Phần phân bổ nối hai phía. Khi phần đã làm đổi nơi nhận, dữ liệu phải còn đọc được nguồn ban đầu và lần chuyển.

## Hình tổng

![Cái nhìn tổng của bước 11: Sản xuất theo mẻ](hinh/00-tong-quan.svg)

```mermaid
flowchart LR
    component["order_line_component<br/>Thành phần đã chụp"] --> job["station_job<br/>Nhu cầu của việc"]
    batch["production_batch<br/>Mẻ làm thực tế"] --> item["production_batch_item<br/>Phần của mẻ"]
    item -->|"made_for_station_job_id: việc ban đầu"| job
    item -->|"station_job_id: nơi nhận hiện tại"| job
    item --> transfer["station_job_transfer<br/>Lần chuyển phần mẻ"]
    transfer -->|"from_station_job_id và to_station_job_id"| job
```

Nhu cầu đi từ thành phần đã chụp tới việc trạm. Phần mẻ giữ cả việc ban đầu lẫn nơi nhận hiện tại, còn bảng chuyển giữ lần đổi nơi nhận.

## Ý chính

- [P2-07 — Nhu cầu và phần phân bổ](01-lat-san-xuat.md): Việc trạm là đích của phần mẻ, dựa trên dữ liệu món đã chụp.

- [S3e — Từ việc trạm tới mẻ](02-er-san-xuat.md): Sơ đồ sản xuất giữ nhu cầu, mẻ, phân bổ, chuyển phần và ghi nhận làm sai.

- Ghi chú làm sai và miền trạng thái được mở rộng bằng migration sau; ER không tự mô tả các cặp chuyển trạng thái. [Bóc tách ý này](02-er-san-xuat.md).

## Đọc tiếp

1. [P2-07 — Nhu cầu và phần phân bổ](01-lat-san-xuat.md)
2. [S3e — Từ việc trạm tới mẻ](02-er-san-xuat.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Đường tiền và ngày bán](../buoc-10-duong-tien/00-tong-quan.md) · [Bước sau: Người, thời điểm và vết sửa](../buoc-12-nguoi-thoi-diem-va-vet/00-tong-quan.md).
