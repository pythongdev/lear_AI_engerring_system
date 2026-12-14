# Backlog riêng của bộ bài học database

Bộ bài trong `docs/private/db/` là tài liệu học cá nhân của chủ repo, không thuộc việc phát triển app. Vì vậy việc của nó
ghi ở đây, không ghi vào `work/backlog.md`. Bộ bài không sở hữu fact nào của quán hay của hệ thống — lệch thì owner trong
[CLAUDE.md §2](../../../CLAUDE.md#2-source-of-truth) thắng.

Trạng thái chỉ do Claude đổi. Người thi công (Codex) không sửa file này.

## In Progress

(trống)

## Done

- [x] HOCDB-01 **Hai bài database quá dài, quá nhiều chữ; cần chia thành các bước nhỏ, mỗi bước một thư mục, có file tổng
  quan rồi mới bóc tách, có hình, có HTML, và có một file gộp để đưa vào NotebookLM làm audio** — L1 (tài liệu học, không
  đổi hành vi app), chủ repo yêu cầu 2026-12-02 (*"2 file hướng dẫn quá nhiều thông tin quá nhiều chữ hãy chia thành các bước
  nhỏ hơn tạo thành folder cho các bước, mỗi folder tổng hợp tất cả các thông tin để tôi đưa vào notebook llm để làm thành
  file audio tôi nghe hãy kết hợp tạo hình ảnh, file html, trong mỗi bước hãy tạo file có cái nhìn tổng rồi bóc tách dẫn ra
  … yêu cầu codex làm bạn kiểm tra"*). Codex làm trong `../lean_wt/HOCDB-01`, nhánh `codex/HOCDB-01`, nền `11a842f`;
  Claude duyệt và vẽ ảnh.

### HOCDB-01 — chi tiết

Nguồn: [nhap-mon-database.md](nhap-mon-database.md) (340 dòng) và [cac-buoc-thiet-ke-db.md](cac-buoc-thiet-ke-db.md)
(2569 dòng, 28 sơ đồ Mermaid). Hai file gốc giữ nguyên, không sửa, không xoá (xoá là lệnh của chủ repo).

Acceptance:

1. Mỗi bước là một thư mục `buoc-NN-<ten>/` dưới `docs/private/db/`; mọi đoạn nội dung của hai file gốc nằm trong đúng một
   bước (bảng đối chiếu mục gốc → bước nằm trong `README.md`).
2. Mỗi thư mục bước có `00-tong-quan.md` (câu hỏi của bước, ý chính, một hình tổng, liên kết tới từng file chi tiết) và các
   file chi tiết ngắn, mỗi file một ý.
3. Mỗi thư mục bước có `notebooklm.md`: một file tự đủ, gộp toàn bộ nội dung của bước, viết văn xuôi để nghe (không mã
   Mermaid, không bảng rộng, mô tả hình bằng lời).
4. Mỗi bước có ít nhất một hình trong `hinh/` (nguồn `.mmd`; `.svg` và `.png` vẽ từ nguồn); mọi sơ đồ của file gốc có mặt.
5. Mỗi bước có `index.html` đọc offline; `docs/private/db/index.html` dẫn tới mọi bước. Không tải tài nguyên mạng.
6. Không thêm fact mới: không số tiền, mọi mã `I-`/`ADR-`/`QD-`/`QC-`/`YC-`/`P2-` dẫn ra đều có trong owner.
7. `./scripts/gate.sh` xanh.

Bàn giao 2026-12-02 — thực hiện: Codex (phiên `01a233c8-3751-7462-9ede-a50bf17f6786`, nhánh `codex/HOCDB-01`, nền
`11a842f`); duyệt: Claude. Vòng duyệt 1 trả 5 điểm: bản nghe ghép máy (đường dẫn chen câu, ER đọc từng cột), hình tổng
hình sao vô nghĩa, ảnh chưa vẽ, `output.md` lọt vào bộ bài — Codex viết lại tay 17 bản nghe và 17 hình tổng. Sandbox Codex
chặn Chromium; chủ repo cho Claude chạy `cong-cu/ve-anh.cjs` của Codex một lần: `TONG so-do=46 fail=0`. Kết quả: 17 bước,
46 sơ đồ (`.mmd` + SVG + PNG), 18 trang HTML offline; `cong-cu/kiem-tra.py` đạt toàn bộ; `./scripts/gate.sh` xanh; hai
file gốc giữ nguyên từng byte. Còn lại: chủ repo xoá file `output.md` còn ở `docs/private/db/` của worktree HOCDB-01, cùng
worktree và nhánh `codex/HOCDB-01` (lệnh xoá).
