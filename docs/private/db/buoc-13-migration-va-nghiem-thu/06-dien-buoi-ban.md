# P2-13 — Diễn và đọc lại

Scenario ghi qua nhiều giao dịch rồi đọc ở kết nối khác để chấm yêu cầu.

**Cần đạt.** Chứng minh các lát ghép được thành chuỗi ghi và đọc, rồi chấm ngược từng
yêu cầu thay vì chỉ đếm bảng đã tạo.

**Đầu vào.** P2-03 đến P2-12 theo cột phụ thuộc của kế hoạch, cùng scenario nghiệm thu
được file cổng dẫn về owner.

**Đầu ra.**
[11-cong-chat-luong-pha-2.md](../../../product/2-db/11-cong-chat-luong-pha-2.md) và
[db/scenario/](../../../../db/scenario/). Nơi quy định các ô cổng là [kế hoạch pha 2
§9](../../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md); nơi giữ bằng chứng và ký
là file cổng, không tick thêm một bản trong bài này.

**Thứ tự.** Cần có ràng buộc, migration, dữ liệu mồi và bộ đối chiếu để kiểm cả quá
trình. Cổng là lúc tìm chỗ hở; không lặng lẽ thiết kế bù để biến lần chấm thành dấu
xanh.

**Ví dụ thật.** Ba file [s1_qr_tai_ban.sql](../../../../db/scenario/s1_qr_tai_ban.sql),
[s2_ba_don_mang_di.sql](../../../../db/scenario/s2_ba_don_mang_di.sql),
[s3_doi_gia_giua_buoi.sql](../../../../db/scenario/s3_doi_gia_giua_buoi.sql) được đọc lại
qua [doc_lai.sql](../../../../db/scenario/doc_lai.sql), rồi
[yc.sql](../../../../db/scenario/yc.sql) chấm yêu cầu. Header bộ kiểm nói rõ các bước
scenario được `COMMIT`, và phần đọc lại ở kết nối khác.

**Nếu làm sai.** Test từng bảng có thể đúng mà chuỗi thao tác vẫn không ghi đủ dữ liệu
để đóng một lần bán hoặc đọc lại từ phiên kết nối mới.



Các ô §9 kiểm những nhóm bằng chứng sau: phủ mã bất biến; query biết kêu; ràng buộc tầng
1 có lời từ chối; yêu cầu dữ liệu có hai câu trả lời; đường lùi chạy thật; dữ liệu mồi
khớp nguồn; scenario đi hết; mốc tính tiền có nguồn; ranh giới pha; câu nghiệp vụ không
bị đoán thay; phần nợ pha 1 được xử lý; các owner và mục lục có đường trỏ đúng. Đây là
cách đọc danh sách cổng, không phải một lần ký mới. Ngay cả khi có đủ bằng chứng, chuyển
pha vẫn cần người có quyền ký theo [file cổng
§7](../../../product/2-db/11-cong-chat-luong-pha-2.md).

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/11-cong-chat-luong-pha-2.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1405–1443.

## Tự kiểm và gợi ý

Mỗi kết quả trong cổng là output chạy thật nào? Có chỗ nào đang lấy sự tồn tại của file test làm bằng chứng test đã chạy không?

**Gợi ý trả lời.** File tồn tại chưa chứng minh đã chạy. Khi đủ bằng chứng vẫn cần người có quyền ký theo file cổng.
