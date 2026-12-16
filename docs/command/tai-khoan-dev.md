# Tài khoản thử trên máy phát triển

Các tài khoản dưới đây chỉ có trong database **làm việc** trên máy phát triển (`make up`, cổng
`127.0.0.1:5433`) và **chỉ để thử**. Mật khẩu ở đây là mật khẩu máy phát triển, giống mật khẩu trong
[compose.yaml](../../compose.yaml): không dùng chúng ở bất kỳ nơi nào khác. Tạo ngày 2026-10-20.

Đăng nhập ở **http://localhost:3000/dang-nhap** sau khi đã chạy `make dev` (xem mục *Chạy toàn bộ hệ
thống* ở [make.md](make.md)). Mở bằng `localhost`, không mở bằng `127.0.0.1`, vì backend chặn lệnh
ghi đến từ origin khác.

| Email để đăng nhập | Mật khẩu | Vai | Gắn với người | Màn vào |
|---|---|---|---|---|
| `chu@quan.test` | `chuquan123` | chủ quán (`owner`) | Chủ quán (dev) | `/chu-quan` |
| `quay@quan.test` | `quay1234` | đứng quầy (`quay`) | Người đứng quầy | `/quay` |
| `trang@quan.test` | `trang1234` | tráng bánh (`trang_banh`) | Người tráng bánh | `/tram` |
| `gap@quan.test` | `gap12345` | gấp bánh (`gap_banh`) | Người gấp bánh | `/tram` |
| `canh@quan.test` | `canh1234` | canh và dọn (`canh_don_ban`) | Người canh & dọn | `/tram` |

Trang đăng nhập nhận email hoặc số điện thoại: gõ đúng email ở cột đầu. Kiểm lại 2026-12-16 (Claude): cả
năm tài khoản đăng nhập được (`POST /sessions` trả 201) và đang `hoat_dong`; trong database hiện chỉ `chu` còn
tên ngắn, bốn tài khoản theo vai không còn tên ngắn — không ảnh hưởng đăng nhập vì ô đăng nhập dùng email.
Các tài khoản `test.NN@session.test` khác trong database do test backend tạo, không có mật khẩu ghi lại.

## Tài khoản khách

| Số điện thoại để đăng nhập | Mật khẩu | Tên | Màn vào |
|---|---|---|---|
| `0999999368` | `khachdev123` | Khách thử (dev) | `/khach/dang-nhap` → `/khach/tai-khoan` |

Tài khoản khách này **không** do `make tai-khoan-dev` tạo: nó có trong database làm việc từ 2026-12-01 (tạo khi
thử trang khách), dùng cho trang Yêu thích, Đơn, Tài khoản khách. Kiểm lại 2026-12-16: `POST
/customer-sessions` trả 201. Sau `make reset` nó mất và chưa có lệnh nào tạo lại — đăng ký lại ở
`/khach/dang-ky` với cùng số và mật khẩu.

Bốn tài khoản theo vai được gắn vào bốn người có sẵn trong dữ liệu mồi, nên lịch sử chấm công,
giao việc và đào tạo của những người đó hiện ra đúng tên. Database dựng trước 2026-10-23 có thể còn hai
tài khoản cũ là `chuquan` và `nguoila`, tạo trong những lần thử trước; mật khẩu của chúng không được ghi
lại ở đâu, nên hãy dùng bảng trên. Sau `make reset` thì hai tài khoản ấy mất hẳn.

## Dựng lại database cùng dữ liệu thử (cập nhật 2026-10-23, T-236)

`make reset` xoá hết dữ liệu, kể cả các tài khoản này. Thứ tự dựng lại đầy đủ:

```bash
make reset        # xoá database
make setup        # bật database, tạo bảng, nạp dữ liệu mồi (món, giá, bàn, người theo vai, nguyên liệu, loại chi)
make seed-thu     # nạp dữ liệu thử cho các mục của trang chủ quán (danh mục, combo, giao việc, đào tạo,
                  # khoản chi, sổ nguyên liệu, chấm công) — không phải sự thật của quán
```

`make seed-thu` cần dữ liệu mồi bản hiện nay: database dựng bằng `seed.pl` cũ (chưa có loại chi) sẽ dừng ở
*"thiếu loại chi từ make seed"* và không ghi gì — khi ấy làm lại từ `make reset`. Việc giao, đào tạo và
ngày công thử gắn vào **Người đứng quầy** (người đầu tiên không phải chủ quán), nên đăng nhập `quay` sẽ thấy
chúng. Lệnh này không tạo tài khoản và không tạo đơn bán; thứ tự giữa nó và bước tạo tài khoản dưới đây
không quan trọng.

## Tạo lại tài khoản

Ở gốc repo, bật backend trong một cửa sổ:

```bash
make be
```

Trong cửa sổ khác, cũng ở gốc repo:

```bash
make tai-khoan-dev
```

Chạy lại an toàn: tài khoản có cùng tên ngắn sẽ được bỏ qua, không đổi mật khẩu hay vai.
Lệnh chỉ chạy được trên database vừa dựng lại: từ khi test và dữ liệu thử thêm người, database làm việc có
nhiều hơn 4 người không phải chủ quán (17 người lúc kiểm 2026-12-16) nên lệnh dừng ở *"Cần đúng 4 người không
phải chủ quán"* trước khi ghi gì. Năm tài khoản ở bảng trên đã có sẵn, nên không cần chạy lại.
Lệnh lấy bốn người không phải chủ quán, sắp theo id, rồi lần lượt gắn với `quay`, `trang`, `gap`,
`canh`; tên hiển thị lấy từ database. Nếu số người không phải chủ quán khác 4, lệnh dừng và báo rõ.
Cuối lệnh có bảng tên đăng nhập và trạng thái tạo mới hoặc bỏ qua.
