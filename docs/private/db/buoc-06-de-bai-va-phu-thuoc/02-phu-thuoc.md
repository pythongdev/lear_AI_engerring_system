# S1 — Phụ thuộc toàn quy trình

Cạnh liền của S1 theo cột Cần xong trước; cạnh nét đứt chỉ đường đọc.

Mũi tên liền giữa các bước pha 2 dưới đây lấy **đúng cột Cần xong trước** của [kế hoạch
pha 2 §6](../../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md). Ký hiệu nối từ
nhiều bước vào một bước nghĩa là phải đủ các đầu vào đó. `P2-04` tới `P2-08` ở cột ấy
được trải thành cả năm cạnh; tương tự, `P2-03` tới `P2-12` trước `P2-13` được trải thành
mười cạnh. Các cạnh nét đứt chỉ đường đọc hoặc giao sang lane khác, không thêm điều kiện
vào bảng kế hoạch.

![S1 — Phụ thuộc toàn quy trình](hinh/01-s1-phu-thuoc.svg)

```mermaid
flowchart TB
    facts["Dữ kiện quán<br/>master_plan/shop-facts.md"]
    subgraph phase_one["Pha 1: đề bài và cách bảo vệ"]
        inv["Bất biến<br/>quality/invariants.md"]
        req["Yêu cầu dữ liệu<br/>docs/product/1-system-design/04-yeu-cau-du-lieu.md"]
        guard["Tầng bảo vệ<br/>docs/product/1-system-design/03-bao-ve-invariant.md"]
        day["Mốc và ngày bán<br/>docs/product/1-system-design/02-thoi-gian-ngay-ban.md"]
        ready["Đầu vào pha 1 đã có nguồn"]
        inv --> ready
        req --> ready
        guard --> ready
        day --> ready
    end
    facts --> inv
    facts --> req
    facts --> guard
    facts --> day
    subgraph phase_two["Pha 2: nơi cất và bằng chứng"]
        p01["P2-01: ranh giới và từ vựng"]
        p02["P2-02: Gate 1d hiểu vùng pha 2"]
        p03["P2-03: quy ước dữ liệu"]
        p12["P2-12: DBMS và quy ước code"]
        subgraph slices["Năm lát có phụ thuộc riêng"]
            p04["P2-04: bán hàng lõi"]
            p05["P2-05: menu và giá"]
            p06["P2-06: đường tiền"]
            p07["P2-07: sản xuất theo mẻ"]
            p08["P2-08: người và vết"]
        end
        p09["P2-09: migration và đường lùi"]
        p10["P2-10: dữ liệu mồi"]
        p11["P2-11: bộ đối chiếu"]
        p13["P2-13: diễn scenario và chấm cổng"]
        p14["P2-14: rà ranh giới và pointer"]
        p01 --> p02
        p01 --> p03
        p03 --> p12
        p03 --> p04
        p03 --> p05
        p03 --> p06
        p03 --> p07
        p03 --> p08
        p12 --> p04
        p12 --> p05
        p12 --> p06
        p12 --> p07
        p12 --> p08
        p04 --> p06
        p04 --> p07
        p06 --> p08
        p04 --> p09
        p05 --> p09
        p06 --> p09
        p07 --> p09
        p08 --> p09
        p04 --> p10
        p05 --> p10
        p04 --> p11
        p05 --> p11
        p06 --> p11
        p07 --> p11
        p08 --> p11
        p10 --> p11
        p03 --> p13
        p04 --> p13
        p05 --> p13
        p06 --> p13
        p07 --> p13
        p08 --> p13
        p09 --> p13
        p10 --> p13
        p11 --> p13
        p12 --> p13
        p13 --> p14
    end
    ready -.-> p01
    ready -.-> p07
    p14 --> gate["Cổng pha 2<br/>docs/product/2-db/11-cong-chat-luong-pha-2.md<br/>Đủ bằng chứng và chủ repo ký chuyển pha"]
    gate --> phase_three["Pha 3: quyền, cửa ghi và hợp đồng"]
    p03 -.-> admin["Lane P2A: yêu cầu admin rồi dựng từng lát"]
    p08 -.-> admin
    admin -.-> later["Lát thêm sau: tiếp tục cùng quy trình kiểm"]
    gate -.-> later
```


Thứ tự số không phải thứ tự thi công: `P2-12` đứng trước năm lát vì cần biết DBMS để
viết ràng buộc chạy thật. Đoạn văn nói về khả năng song song trong kế hoạch được viết
khái quát hơn bảng phụ thuộc; sơ đồ này theo bảng, chẳng hạn `P2-06` vẫn cần `P2-04` và
`P2-08` vẫn cần `P2-06`. Thứ tự migration vật lý còn phụ thuộc bảng mà mỗi file SQL sửa;
xem [S7](../buoc-13-migration-va-nghiem-thu/02-dong-thoi-gian.md), đừng lấy [S1](../buoc-06-de-bai-va-phu-thuoc/02-phu-thuoc.md) làm lệnh chạy SQL.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/10-quy-uoc-code.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 37–137.

## Tự kiểm và gợi ý

Vì sao P2-12 đứng trước các lát P2-04 đến P2-08?

**Gợi ý trả lời.** Cần chốt DBMS và công cụ để ràng buộc chạy thật. P2-06 còn cần P2-04; P2-07 cần P2-04; P2-08 cần P2-06. Đây không phải lịch chạy SQL.
