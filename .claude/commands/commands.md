---
description: Liệt kê mọi lệnh chạy được trong repo (scripts + hook) để đối chiếu
allowed-tools: Bash(ls:*), Bash(cat:*), Bash(grep:*)
---

# Lệnh của hệ thống

Mỗi script trong `scripts/` tự giới thiệu ở dòng đầu header của nó:

!`grep -m1 -E '^# ' scripts/*.sh`

Hook git, và hook phiên khai trong `.claude/settings.json`:

!`grep -m1 -E '^# ' scripts/hooks/*`

!`grep '"command":' .claude/settings.json 2>/dev/null || echo "(không có settings.json)"`

## Việc của bạn

In cho người dùng bảng dưới đây, là những lệnh người ta gõ tay. Sau bảng, liệt kê các script còn lại theo kết quả ở trên, mỗi script một
dòng, chia ba nhóm: cổng do `gate.sh` gọi, test (`*.test.sh`), còn lại. Lệnh nào trong bảng trỏ tới một script không còn tồn tại thì nói
rõ ra. Muốn biết một script làm gì chi tiết hơn thì đọc header của chính nó; đừng đoán.

| Lệnh | Làm gì | Khi nào gõ |
|---|---|---|
| `./scripts/brief.sh` | In trạng thái sống của hệ thống. Chỉ trỏ, không bao giờ chặn. | Khi nghi trạng thái đã đổi; Claude Code tự chạy ở `SessionStart`. |
| `./scripts/gate.sh` | Mọi cổng, và phần nặng của những gì đang đổi. | Sau mỗi thay đổi. |
| `./scripts/gate.sh --full` | Mọi cổng, và mọi phần nặng mà nội dung hiện tại chưa từng xanh. | Sau rebase, sau nhập nhánh, trước khi push. |
| `gh run watch` | Theo một lượt kiểm trên GitHub. Mỗi lần đẩy `P4A-01` hay `main`, `.github/workflows/gate.yml` chạy đủ những gì `gate.sh --full` chạy, mỗi phần một job. | Sau khi push; lượt đỏ thì `gh run view --log-failed`. |
| `./scripts/verify.sh --only be,db` | Chỉ những phần nặng được nêu: `fe` · `test` · `be` · `db`. | Khi commit bị từ chối vì một phần chưa kiểm. |
| `./scripts/gate-stamp.sh summary head` | Phần nào của bản ở `HEAD` đã kiểm, phần nào chưa. | Trước khi nhập nhánh hay push. |
| `./scripts/check-scope.sh --list` | Mọi file scope đang có và task của nó. | Khi brief cảnh báo scope không ở *In Progress*. |
| `./scripts/next-id.sh` | Mã `T` · `ADR` · `F` · `U` kế tiếp chưa ai dùng, nhìn cả nhánh và worktree chưa nhập; thêm `--take T` thì giữ chỗ luôn. | Trước khi mở việc, ghi quyết định, finding hay câu hỏi mới. |
| `./scripts/clean-up.sh` | In worktree, nhánh, file scope đã xong việc, và lý do giữ những cái còn lại (`--all` nêu đủ tên); thêm `--apply` thì hỏi một câu rồi dọn; `--apply-drafts` gỡ worktree chỉ còn bản nháp đã có đủ trong lịch sử. | Khi muốn trả lại đĩa; chỉ chủ repo gõ hai lựa chọn ấy. |
| `./scripts/archive-done.sh` | In việc sẽ chuyển từ *In Progress* sang *Done*; thêm `--apply` thì làm thật. | Khi *In Progress* dài ra. |
| `./scripts/reconcile.sh` | Bộ đối chiếu bất biến trên một database thật. | Sau khi đóng quán. |
| `./scripts/e2e.sh` | Dựng database, backend, frontend riêng, chạy ba luồng chính trên trình duyệt thật rồi gỡ sạch; không nằm trong `gate.sh`. Cần Docker; lần đầu cài playwright trong `e2e/`. | Trước khi nhập việc chạm luồng gọi món, giao hàng, thu tiền, đối soát. |
| `./scripts/vuln-check.sh` | Báo thư viện của `be/` và `fe/` có lỗ hổng đã công bố; chỉ báo, không nâng gì, không nằm trong `gate.sh`. Thoát 1 là có lỗ hổng phải xử lý, 3 là chưa quét được. Cần mạng. `.github/workflows/vuln.yml` cũng chạy nó. | Trước khi push, sau khi nâng thư viện. |
| `./scripts/session-stats.sh` | In mỗi phiên một dòng (prompt mở đầu kiểu nào, model, số câu sửa lại, context, tiền quy đổi) và hai bảng gộp; `--days N` đổi số ngày, mặc định 7. | Khi muốn biết một phiên tốn hay bị sửa lại, hay trước khi sửa bảng chọn model. |
| `./scripts/install-hooks.sh` | Cài hook git của repo vào bản clone này. | Một lần cho mỗi bản clone. |
| `make help` | Mọi lệnh chạy app, database và server dev. | Khi muốn dựng app. |

Bảng này chỉ nói về lệnh. Quy tắc làm việc và Definition of Done nằm ở `CLAUDE.md`; các cổng review còn lại ở `quality/review-gate.md`.
