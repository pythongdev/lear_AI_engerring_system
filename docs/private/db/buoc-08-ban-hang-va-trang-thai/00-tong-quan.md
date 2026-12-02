# Bước 08 — Bán hàng lõi và vòng đời

## Câu hỏi của bước

Làm sao nối đúng bàn với đơn và đọc đúng chuyển trạng thái?

## Vì sao cần

Phiên và bàn cùng tồn tại chưa đủ chứng minh chúng thuộc cùng một lượt sử dụng. Khóa ghép giữ quan hệ đó. Tập giá trị trạng thái lại khác bảng chuyển tiếp nghiệp vụ, nên cần đọc hai nguồn riêng.

## Hình tổng

![Cái nhìn tổng của bước 08: Bán hàng lõi và vòng đời](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    subgraph relation["Quan hệ bàn, phiên và đơn"]
        table["dining_table"] --> member["table_session_member"]
        session["table_session"] --> member
        member -->|"Cặp phiên và bàn"| order["sales_order"]
        order --> line["order_line"]
    end
    subgraph session_life["Vòng đời phiên"]
        so["open"] -->|"Đơn đầu được xác nhận"| ss["serving"]
        ss -->|"Ra hóa đơn"| sa["awaiting_payment"]
        sa -->|"Gọi thêm"| ss
        sa -->|"Nhận tiền hoặc cho nợ; đóng phiên"| sc["closed"]
    end
    subgraph order_life["Vòng đời đơn"]
        onew["new"] -->|"Kênh phải duyệt"| op["pending_confirmation"]
        onew -->|"Kênh không phải duyệt"| oc["confirmed"]
        op -->|"Duyệt"| oc
        op -->|"Từ chối"| ox["cancelled"]
        oc --> oi["in_progress"]
        oc -->|"Quầy hủy"| ox
        oi --> od["delivering"]
        oi --> of["completed"]
        oi -->|"Quầy hủy"| ox
        od -->|"Giao xong và thu tiền"| of
        of -->|"Quầy hủy đơn đã xong"| ox
    end
    session -.->|"status"| so
    order -.->|"status"| onew
```

Phần quan hệ nối bàn với phiên qua thành viên rồi tới đơn và dòng món. Hai phần còn lại tách vòng đời phiên và đơn; các đường nét đứt chỉ cột trạng thái đang được giải thích.

## Ý chính

- [P2-04 — Ranh giới của bán hàng lõi](01-lat-loi.md): Lát lõi tách bàn, phiên, lượt gọi và dòng món để các lát khác tham chiếu.

- [S3a — Các bảng bán hàng lõi](02-er-loi.md): ER lõi cho thấy quan hệ ghép và các cột được bổ sung qua nhiều migration.

- [S6a — Vòng đời phiên bàn](03-vong-doi-phien.md): Phiên có bốn mã trạng thái; trạng thái của bàn được đọc từ chi tiết.

- [S6b — Vòng đời đơn](04-vong-doi-don.md): CHECK giữ tập mã đơn, còn bảng vòng đời mới quy định cặp chuyển hợp lệ.

## Đọc tiếp

1. [P2-04 — Ranh giới của bán hàng lõi](01-lat-loi.md)
2. [S3a — Các bảng bán hàng lõi](02-er-loi.md)
3. [S6a — Vòng đời phiên bàn](03-vong-doi-phien.md)
4. [S6b — Vòng đời đơn](04-vong-doi-don.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Ranh giới, quy ước và DBMS](../buoc-07-ranh-gioi-va-quy-uoc/00-tong-quan.md) · [Bước sau: Menu và bản chụp trên đơn](../buoc-09-menu-va-ban-chup/00-tong-quan.md).
