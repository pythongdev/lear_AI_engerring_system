# Lược đồ ghi âm của ghi nhanh

QLN-08 · thi công theo ADR-167. Lời quán: `master_plan/shop-facts.md` §8.12 điểm 4 (b) và lượt bốn điểm 4. Tên, kiểu và ràng
buộc do [migration](../../../db/migrations/20261220100000_ghi_am.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng | Ý định |
|---|---|
| `quick_note_recording` | Một dòng mỗi tệp ghi âm chủ quán gắn vào một ghi nhanh: ghi chú, khoá tệp trong kho, cỡ, người và lúc tải lên |

Tệp nằm trong kho tệp chung (`BANHCUON_FILE_DIR`, ADR-107 · ADR-114); database chỉ cất khoá `file_code` (`QD-61`), dạng
`recordings/quick-notes/<32 hex>.<webm|m4a|ogg>` buộc bằng ràng buộc, cùng khuôn khoá ảnh món. Mỗi ghi chú nhiều nhất một ghi
âm (chỉ mục duy nhất trên `quick_note_id`). Cỡ từ 1 byte tới 10 MiB — con số đoán của phiên (ADR-167 điểm 4). Vai ghi được
SELECT và INSERT, không UPDATE, không DELETE (`QD-50`); trigger `record_revision_capture` (`QD-52`) để lại vết nếu chủ lược đồ
sửa tay.

Luật *thôi phát khi ghi chú xong hoặc ẩn* không ở bảng này: cửa nghe đọc `done_at` · `hidden_at` của `quick_note` (ADR-164
điểm 7, ADR-167 điểm 7). Dòng và tệp còn nguyên sau lúc ấy, nên bỏ đánh dấu xong thì nghe lại được.

## Đối chiếu và đường lùi

`db/tests/qln08_quick_note_recording.sql` giữ tầng 1: thêm qua vai ghi mang người của phiên, ghi âm thứ hai cho một ghi chú
bị từ chối, khoá tệp sai dạng và cỡ ngoài khoảng bị từ chối, vai ghi không sửa và không xoá. Lát không thêm bất biến `I-0xx`:
không có tiền hay phép cộng nào dựa trên bảng này.

Down khoá bảng và từ chối khi còn dòng — mất dòng là mất đường tới tệp trong kho. Khi rỗng mới gỡ trigger vết và bảng.
