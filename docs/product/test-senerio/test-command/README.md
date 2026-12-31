# Lệnh chạy lại các bài kiểm

Các lệnh đã dùng khi đi thử bốn mươi kịch bản ở [README.md](../README.md) và khi sửa mười một lỗi của [báo cáo 2026-12-30](../bao-cao-2026-12-30.md).
Mọi lệnh gõ ở thư mục gốc của repo, và cần Docker Desktop đang mở. Lệnh ở mục 2 và mục 3 đã chạy lại ngày 2026-12-31, riêng máy sạch chạy ở cổng 3295 thay cho 3000. `make dev-iphone`, lệnh bật luật giờ bán và lệnh dọn dẹp chưa chạy lại hôm ấy.

## Chọn lệnh nào

| Muốn biết | Mục | Mất khoảng |
|---|---|---|
| Tự bấm thử trên máy đang dùng | [1](#1-bấm-thử-bằng-tay) | tuỳ bạn |
| Bấm thử từ đầu mà giữ nguyên dữ liệu đang có | [2](#2-máy-sạch-để-bấm-thử) | 1 phút để dựng |
| Mười một lỗi cũ có quay lại không | [3](#3-mười-một-lỗi-cũ) | 1 phút |
| Cả hệ thống có hỏng chỗ nào không | [4](#4-kiểm-cả-hệ-thống) | 20 tới 40 phút |

## 1. Bấm thử bằng tay

Lần đầu trên một máy:

```bash
make setup
make seed-thu
make ma-qr-so-ban
make dev
```

Để nguyên cửa sổ ấy. Mở cửa sổ lệnh thứ hai:

```bash
make tai-khoan-dev
```

Những lần sau chỉ cần `make dev`. Tắt bằng Ctrl+C.

Hai trường hợp phải bật máy khác đi:

| Kịch bản | Lệnh |
|---|---|
| KOL-9, và bước 7 của CHU-13: cần luật giờ bán | `make dev BANHCUON_DEV_BO_GIO_BAN=0` |
| Cầm iPhone thật | `make dev-iphone`, xem [ket-boi-iphone.md](../../../command/ket-boi-iphone.md) |

## 2. Máy sạch để bấm thử

Dựng một database mới bên cạnh, nên đơn, tài khoản và số liệu đang có không bị đụng. Bấm Ctrl+C ở cửa sổ `make dev` đang chạy, mở **cửa sổ lệnh mới** rồi chạy:

```bash
export COMPOSE_PROJECT_NAME=dithu DB_PORT=55594
make setup
make seed-thu
make ma-qr-so-ban
make dev
```

Cửa sổ thứ hai:

```bash
export COMPOSE_PROJECT_NAME=dithu DB_PORT=55594
make tai-khoan-dev
```

Phải có dòng `export` ở cả hai cửa sổ. Thiếu nó thì lệnh chạy vào database đang dùng. Đóng hai cửa sổ ấy là trở về máy cũ.

**Thử CHU-10 (bàn bỏ quên) mà không chờ một đêm.** Trên máy sạch, phục vụ xong Bàn 13 rồi chạy ở cửa sổ thứ hai:

```bash
docs/product/test-senerio/test-command/ban-bo-quen.sh 13
```

Lệnh lùi bữa đang mở của bàn ấy về hôm qua. Tải lại trang Vận hành thì thẻ ghi **chưa đóng** và có nút **Xử lý phiên cũ**. Script từ chối chạy trên database đang dùng.

## 3. Mười một lỗi cũ

Phần màn hình, khoảng 10 giây:

```bash
(cd fe && npx vitest run src/app/ban/di-thu.test.tsx src/app/dat-mon/di-thu.test.tsx src/app/ban/danh-muc-khach.test.tsx src/app/chu-quan/van-hanh/thu-tien.test.tsx src/app/chu-quan/van-hanh/trao-don.test.tsx src/app/chu-quan/van-hanh/van-hanh.test.tsx)
```

Phần tiền combo ở máy chủ, khoảng 30 giây:

```bash
docs/product/test-senerio/test-command/test-may-chu.sh
```

Đạt khi lệnh đầu ghi `passed` mà không có `failed`, lệnh sau có ba dòng **XANH**.

| Lỗi | Kịch bản | Test giữ |
|---|---|---|
| Sao không sáng; máy khách không nói số tiền quầy thu; món hết bán không nêu tên | KTQ-7, QUAY-4, CHU-2 | `ban/di-thu.test.tsx` |
| Nút *Đặt đơn* mờ không lý do; quán đóng không báo; *Gửi lại* gọi nhầm tên món | KOL-6, KOL-9, CHU-2 | `dat-mon/di-thu.test.tsx` |
| Combo nằm sai chỗ | CHU-11 | `ban/danh-muc-khach.test.tsx` |
| Báo sai tiền khi giảm giá; lộ mã `debtor_name` | CHU-5, QUAY-5 | `van-hanh/thu-tien.test.tsx`, `van-hanh/trao-don.test.tsx` |
| Thiếu giờ khách hẹn; lộ mã `not_on_counter_duty` | QUAY-6, QUAY-1 | `van-hanh/van-hanh.test.tsx` |
| Dòng combo thiếu tiền nhân | KOL-1, KOL-3 | `test-may-chu.sh` |

Muốn kiểm rộng hơn trong các trang đã sửa:

```bash
(cd fe && npx vitest run src/app/ban src/app/dat-mon src/app/chu-quan/van-hanh)
(cd fe && npm run typecheck)
(cd fe && npm run lint)
```

Muốn kiểm gói máy chủ khác thì nêu tên, thêm dấu hai chấm để chọn ca:

```bash
docs/product/test-senerio/test-command/test-may-chu.sh ./internal/phien './internal/don:Combo'
```

## 4. Kiểm cả hệ thống

```bash
./scripts/gate.sh --full
```

Đạt khi cuối cùng có dòng `PASS  gate`. Phần nào đã kiểm trên đúng nội dung này thì máy bỏ qua, nên lần chạy thứ hai chỉ mất vài giây. Chạy riêng từng phần:

```bash
./scripts/verify.sh --only fe
./scripts/verify.sh --only be
./scripts/verify.sh --only db
./scripts/verify.sh --stamps
```

Lệnh cuối chỉ cho biết phần nào đã kiểm, phần nào chưa. Nhiều phiên cùng chạy kiểm thì máy quá tải và test giao diện báo `Test timed out`. Gặp vậy thì đợi máy rảnh rồi chạy lại.

**Trình duyệt tự bấm.** Lệnh dưới dựng database, máy chủ và trang riêng, rồi tự đi ba luồng trên trình duyệt thật: khách quét mã ở bàn, đơn web giao tận nơi, bán tại quầy tới lúc đóng ngày. Mất khoảng 2 phút, tự dọn sạch, chạy được cả khi `make dev` đang mở.

```bash
./scripts/e2e.sh
```

Đạt khi dòng cuối là `e2e: PASS`; lần gần nhất đạt là 2026-12-31. Khi đỏ, lệnh in bước hỏng và chỗ để ảnh chụp màn hình. Lệnh này không nằm trong `gate.sh`, nên đổi chữ hay đổi chỗ nút trên màn bán hàng thì nhớ chạy lại nó.
Các script chụp hình cho bốn mươi kịch bản để ở thư mục tạm và không còn, nên muốn có hình mới thì phải bấm và chụp lại.

## Dọn dẹp

Hai lệnh dưới **xoá hẳn** database của mục 2 và mục 3. Database đang dùng không nằm trong đó.

```bash
docker compose -p dithu down -v
docker compose -p banhcuon_kiemthu down -v
```
