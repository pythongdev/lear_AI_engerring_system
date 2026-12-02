# S8 — Đi từ câu hỏi tới bằng chứng

Mỗi cổng chấm một phạm vi; đọc cả NOTE và SKIP trước khi bàn giao.

![S8 — Đi từ câu hỏi tới bằng chứng](hinh/02-s8-cong-them-bang.svg)

```mermaid
flowchart TB
    question["Câu hỏi nghiệp vụ cần đọc lại"]
    owner["Tìm YC, I và tầng bảo vệ ở owner"]
    missing["Chưa có lời hoặc chưa đủ quyền quyết<br/>Gửi người quyết định, chưa dựng phần phụ thuộc"]
    design["Thiết kế bảng, khóa, kiểu và giao dịch<br/>docs/product/2-db/01-quy-uoc-du-lieu.md<br/>docs/product/2-db/10-quy-uoc-code.md"]
    review["Thiết kế được duyệt trong task thay đổi DB"]
    migration["Thêm cặp up và down ở cuối dãy<br/>db/migrations/"]
    evidence["Test đi qua và từ chối<br/>db/tests/<br/>Query và proof lỗi cài<br/>db/reconcile/<br/>db/reconcile/proof/"]
    docs["Cập nhật file lát, sổ migration và đường trỏ<br/>docs/product/2-db/07-thu-tu-migration.md"]
    names["scripts/check-schema-names.sh<br/>So tên bảng hai phía"]
    dbcheck["scripts/db-check.sh<br/>Dựng riêng, lùi, test, mồi, proof và scenario"]
    codes["scripts/reconcile.sh --codes<br/>Đối chiếu danh sách mã"]
    reconcile["scripts/reconcile.sh<br/>Chọn đúng môi trường cần đối chiếu<br/>Query ra tập rỗng"]
    gate["scripts/gate.sh<br/>Đọc cả PASS, NOTE và SKIP"]
    fix["Đỏ: đọc nguyên nhân và sửa đúng owner trong scope<br/>Chạy lại phần kiểm bị tác động"]
    handoff["Diff cùng bằng chứng để người duyệt kiểm"]
    question --> owner
    owner --> missing
    owner --> design
    design --> review
    review --> migration
    migration --> evidence
    evidence --> docs
    docs --> names
    names --> dbcheck
    dbcheck --> codes
    codes --> reconcile
    reconcile --> gate
    gate --> handoff
    names --> fix
    dbcheck --> fix
    codes --> fix
    reconcile --> fix
    gate --> fix
    fix --> design
```


Nhánh đỏ không có nghĩa cứ sửa query cho hết dòng: phải tìm dữ liệu, luật, lược đồ hay
chính phép kiểm nào sai. **Gate 1e chỉ so tên bảng** theo các hình mà header
[check-schema-names.sh](../../../../scripts/check-schema-names.sh) nhận, không chứng minh
cột và sơ đồ trong bài riêng này đúng. `db-check` chạy đối chiếu trên database kiểm;
chạy `reconcile` trên database làm việc lại trả lời câu hỏi về dữ liệu ở database đó.
`gate` có thể bỏ qua build và test trong lượt chỉ sửa tài liệu. Đó là ba phạm vi bằng
chứng khác nhau.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/11-cong-chat-luong-pha-2.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2427–2474.

## Tự kiểm và gợi ý

Gate 1e, db-check và reconcile chứng minh cùng một điều không?

**Gợi ý trả lời.** Không. Gate 1e so tên bảng; db-check chạy database kiểm; reconcile đọc môi trường được chọn. Gate có thể bỏ qua build và test khi chỉ sửa tài liệu.
