# Đánh giá `CLAUDE.md`: đang vận hành thế nào, có nên sửa không

Viết 2026-12-23 (Claude Code) theo yêu cầu của chủ repo, trên nhánh `P4A-01` ở commit `06c5003f`. Đọc cùng
[báo cáo hệ thống AI](../AI-system/bao-cao-he-thong-ai-2026-12-23.md) và [báo cáo code](../code-system/bao-cao-code-he-thong.md).
Báo cáo này chỉ đánh giá và đề xuất; [CLAUDE.md](../../../../CLAUDE.md) chưa bị sửa chữ nào.

## 1. Kết luận

**Nên sửa, nhưng là viết gọn lại chứ không thay cách làm.** Các luật trong `CLAUDE.md` tốt và phần lớn được làm theo gần như tuyệt
đối. Cái hỏng là chính file: nó dài gấp rưỡi so với ba tháng trước, giữ vài câu đã sai, và dài tới mức Codex thường không nhận đủ.

| Mặt | Đánh giá | Căn cứ |
|---|---|---|
| Nội dung luật | Tốt | Luật cụ thể được theo 89 tới 100 % |
| Một dữ kiện một chỗ | Tốt | Máy đối chiếu khớp tài liệu, database và API |
| Còn đúng với hôm nay | Yếu | Năm chỗ sai hoặc trái nhau (mục 3.1) |
| Độ dài | Yếu | 499 dòng, 37 KB; Anthropic khuyên dưới 200 dòng |
| Tới đủ người đọc | Yếu với Codex | Tháng 12, 20 trên 68 phiên thiếu ít nhất một mục |
| Tự giữ gọn | Yếu | Đã rút gọn một lần rồi phình lại y như cũ |

Việc sửa đã có mã sẵn là `T-537` (rút gọn `CLAUDE.md`). Nên làm nó ngay sau `T-536` (sửa cổng kiểm), vì `T-536` đang sửa dở cùng file
này. Mục 5 đề nghị thêm năm điều vào `T-537`, vì tiêu chí hiện có của nó chưa chữa được nguyên nhân.

## 2. Phần đang chạy tốt

Tôi đọc nhật ký 156 phiên Claude từ 22/11 và lịch sử git từ 9/12 để xem AI có làm theo luật không.

| Luật | Làm theo | Có máy nhắc hoặc chặn? |
|---|---:|---|
| Nạp skill `fe-nhat-quan` trước khi sửa giao diện | 46/46 phiên | Không |
| Trả lời bằng tiếng Việt | gần như mọi lượt; 4 lượt tiếng Anh trên 668 | Không |
| Không lách hook khi commit | 0 lần lách trên 423 lệnh | Không |
| Ghi mức rủi ro cho việc | 240/241 việc | Không |
| Tiêu đề commit tối đa 72 ký tự | 328/332 commit | Hook nhắc |
| Tự chạy cổng kiểm khi có sửa file | 207/232 lượt | Cổng tự động ở cuối lượt |
| Viết tiêu chí nghiệm thu | ít nhất 215/241 việc | Không |
| Báo cáo dạng văn xuôi, không phải gạch đầu dòng | 182/232 báo cáo | Không |
| Gắn link tới đúng dòng khi nhắc một mã | 37/70 báo cáo | Không |
| Có người khác duyệt | nhiều nhất 129/178 việc; 49 việc tự ghi là chưa duyệt (báo cáo AI) | Không |

Bài học: **luật ngắn, cụ thể, có thời điểm rõ thì được theo dù không có máy canh**. "Nạp skill trước lần sửa đầu tiên" đạt 46/46. Luật
tốn công ở cuối việc, như gắn link hay nhờ duyệt, bị bỏ nhiều nhất. Vì vậy cách làm cho hệ thống tốt hơn là viết ngắn và rõ,
không phải viết thêm.

Ba thứ nên giữ nguyên khi viết lại: bảng "ai sở hữu dữ kiện nào", thang rủi ro L0 tới L3, và luật không tự bịa nghiệp vụ.

## 3. Phần đang chạy xấu

### 3.1 Năm chỗ sai hoặc trái nhau

**Vấn đề.** File được nạp vào mọi phiên, nên một câu sai ở đây là câu sai được nhắc mỗi ngày.

| Chỗ | File đang nói | Thực tế |
|---|---|---|
| [Dòng 265](../../../../CLAUDE.md#L265) | Tách nhánh từ `main` | `main` dừng ở 30/8, chậm 1.077 commit. Nhánh chung thật là `P4A-01`, nhưng `CLAUDE.md` không nói |
| [Dòng 266 tới 275](../../../../CLAUDE.md#L266) | Chỉ commit khi được yêu cầu; commit là việc của chủ repo; rồi Claude được tự commit | Chỉ câu cuối còn đúng. Câu giữa còn nói `settings.json` chặn commit, nhưng lệnh chặn ấy đã gỡ từ 8/12 |
| [Dòng 267](../../../../CLAUDE.md#L267) | Chạy mọi lệnh, trừ xoá và commit | Lệnh đẩy code cũng bị chặn, ở cấu hình riêng trên máy bạn |
| [Dòng 73](../../../../CLAUDE.md#L73) | FE admin "đang bị chặn" | Cả 11 bước đã xong |
| [Dòng 76](../../../../CLAUDE.md#L76) | Chat "chờ ADR-136" | Quyết định ấy đã chốt từ 1/11 |

**Nguyên nhân.** Lời sửa được viết thêm bên dưới câu cũ. Hai dòng cuối là *tình trạng* của việc, thứ mà chính file này nói chỉ được
nằm ở sổ việc.

**Ảnh hưởng.** Dòng 265 nguy hiểm nhất: phiên nào làm đúng từng chữ sẽ bắt đầu từ code của bốn tháng trước. Tới nay các phiên tránh
được vì thấy nhánh đang mở, không phải nhờ luật.

### 3.2 Codex thường không đọc được trọn file

**Vấn đề.** Claude được nạp thẳng cả file. Codex phải tự mở bằng lệnh, và một lần đọc chỉ nhận được khoảng 40 KB; phần giữa bị cắt.

**Nguyên nhân.** Codex hay đọc gộp `AGENTS.md`, `CLAUDE.md` và tóm tắt đầu phiên trong một lệnh. Ba thứ cộng lại nay khoảng 48 KB.

| Tháng | Phiên Codex đọc file | Có lần bị cắt | Vẫn thiếu ít nhất một mục sau khi đọc bù |
|---|---:|---:|---:|
| 10 | 203 | 83 | 31 (15 %) |
| 11 | 211 | 101 | 22 (10 %) |
| 12 | 68 | 51 | **20 (29 %)** |

**Ảnh hưởng.** Tháng 12, mục hay thiếu nhất là mục 6, luật về git (13 phiên), rồi tới mục 5, cách kiểm. Codex đang hết hạn mức tới
10/1, nên đây là lúc tốt để sửa trước khi nó quay lại.

### 3.3 Đã rút gọn một lần, rồi phình lại

| Ngày | Kích thước |
|---|---:|
| 29/9, trước khi rút gọn | 37,3 KB |
| 29/9, sau khi rút gọn | 24,5 KB |
| 3/12 | 31,2 KB |
| 23/12 | 37,1 KB |

**Nguyên nhân có hai.** Thứ nhất, file tự ra lệnh cho mình lớn lên: mục 7.2 bắt mỗi loại dữ kiện mới phải thêm một dòng vào bảng ở mục 2.
Mỗi lần làm lại một trang là thêm một sổ việc, mỗi lát lược đồ thêm một tên file. Bảng ấy gây 61 % phần tăng, và 79 trên 96 commit
chạm `CLAUDE.md` chỉ sửa bảng. Phần còn lại hầu hết nằm ở mục 5 và 6, nơi cách cổng và hook chạy được chép lại dù đã có ở đầu script.

Thứ hai, lần rút gọn trước (`ADR-064`) đã cân nhắc và **không đặt trần kích thước**, vì không có cổng nào đo. Kết quả ba tháng qua cho
thấy lời dặn suông không giữ được.

**Ảnh hưởng.** Tiền không phải lý do chính: file chiếm khoảng 6 % lượng chữ model đọc mỗi lần gọi (ước tính). Cái giá thật là luật quan trọng
bị chìm giữa danh sách tên file. [Tài liệu của Anthropic](https://code.claude.com/docs/en/memory) cũng nói file dài làm AI theo luật kém
hơn, và gặp hai câu trái nhau thì AI có thể chọn bừa một câu.

### 3.4 Thiếu luật cho tình huống đang diễn ra

Mục 7.4 viết cho cặp Claude dẫn, Codex làm. Từ giữa tháng 12 Claude vừa làm vừa tự duyệt mà file không nói phải thay bằng gì. `T-537` đã
có tiêu chí cho việc này.

## 4. Nên sửa từng mục thế nào

| Mục | Nay (byte) | Nên làm |
|---|---:|---|
| 1. Tổng quan | 3.018 | Giữ hai luật về cách trả lời, viết ngắn lại |
| 2. Nguồn sự thật | 12.513 | Gộp các dòng sổ việc thành một dòng trỏ tới file mục lục; dòng lược đồ trỏ tới thư mục |
| 3. Luật làm việc | 3.483 | Giữ gần nguyên |
| 4. Điều chưa rõ | 866 | Giữ nguyên |
| 5. Cách kiểm | 3.920 | Bỏ danh sách 11 bước, đã có ở đầu `scripts/gate.sh`; giữ các luật cần người nhớ |
| 6. Git | 5.709 | Viết lại (bản nháp bên dưới) |
| 7. Giữ hệ thống cập nhật | 6.408 | Rút 7.4, vì quy trình giao việc đã ở `docs/prompt-guideline.md` mục 6; thêm luật khi vắng AI thứ hai |
| 8. Thế nào là xong | 1.111 | Giữ nguyên |

Tôi đã làm thử trên bản sao với ba mục 2, 5 và 6: file từ 37,1 KB còn **24,1 KB**, từ 499 còn 384 dòng. Muốn xuống dưới 20 KB như `T-537`
đòi thì phải rút thêm khoảng 4 KB ở mục 1 và 7. Mức này làm được, nhưng tôi chưa thử. Tôi không khuyên cố về 200 dòng, vì tới đó phải bỏ luật.

**Bản nháp phần đầu mục 6.** Nó thay ba câu trái nhau bằng một bảng:

```markdown
| Việc | Claude | Codex | Chủ repo |
|---|---|---|---|
| Lệnh thường | chạy, không hỏi | chạy, không hỏi | — |
| `git commit` | tự chạy khi gate xanh | không bao giờ | được |
| `git push` | chỉ đưa lệnh | không bao giờ | chạy |
| Xoá (file, nhánh, worktree, stash, container, volume) | chỉ đưa lệnh | chỉ đưa lệnh | chạy |

- **Nhánh chung là `P4A-01`.** Mở nhánh mới từ đó và nhập về đó. Không tách nhánh từ `main`, không commit thẳng vào `main`.
- **Làm và commit trong worktree riêng** `../lean_wt/<lane>`, không ở thư mục chính.
- **Một task một commit.** Tiêu đề `T-XXX: what changed`, tối đa 72 ký tự.
- Không `--no-verify`. Không gộp việc của người khác: nêu tên nó trong báo cáo.
```

**Hai điều không nên làm:**

- **Đánh số lại các mục.** Hơn 700 chỗ trong repo, chưa kể sổ việc, trỏ tới `CLAUDE.md §2`, `§3.5`, `§6.1`…, và chúng sẽ trỏ sai.
- **Tách luật sang `.claude/rules/`.** Claude Code tự nạp thư mục ấy, còn Codex thì không, nên hai bên sẽ theo hai bộ luật.

## 5. Đề nghị thêm vào `T-537`

`T-537` đã có trần 20.000 byte kèm cổng canh, viết lại mục 6, và file mục lục cho sổ việc. Nên thêm:

1. **Sửa câu về nhánh**: ghi rõ nhánh chung, bỏ câu tách từ `main`.
2. **Sửa mục 7.2**, nơi sinh ra việc phình: lane mới và lát lược đồ mới ghi vào file mục lục, không thêm dòng vào `CLAUDE.md`.
3. **Cấm ghi tình trạng** ("đang bị chặn", "chờ…") trong `CLAUDE.md`, và gỡ hai chỗ đang sai.
4. **Đo cả gói Codex đọc**: `AGENTS.md`, `CLAUDE.md` và tóm tắt đầu phiên cộng lại dưới 36 KB. Với trần 20 KB, gói còn khoảng 31 KB.
5. **Ghi bổ sung cho `ADR-064`**, vì quyết định cũ bác cả trần kích thước lẫn việc bớt dòng ở bảng mục 2.

**Thứ tự:** nhập `T-536`, làm `T-537`, rồi mới mở thêm lane. Trong lúc chờ, không thêm gì vào `CLAUDE.md`.

**Biết là đã tốt hơn khi:** file dưới 20 KB sau một tháng, không còn phiên Codex nào thiếu mục, và tỉ lệ ở mục 2 không giảm.

**Điều sửa file này không chữa được:** cổng xanh mà test chưa chạy, chưa có bản sao lưu, và quán chưa dùng thử. Ba việc ấy ảnh hưởng lớn
hơn, và nằm ở kế hoạch của báo cáo hệ thống AI.

## 6. Bạn cần quyết

1. **Nhánh chung là `P4A-01`, hay đưa `main` lên rồi dùng lại `main`?** Tôi khuyên ghi `P4A-01` ngay vì đó là sự thật hôm nay, còn việc đưa
   `main` lên để tới lúc mở pha 5.
2. **Báo cáo có cần link tới từng dòng cho mỗi mã không?** Luật này chỉ được theo một nửa. Tôi khuyên thu hẹp: chỉ gắn link cho điều còn
   mở mà bạn phải quyết.

## 7. Giới hạn của các con số

- Phần tuân thủ do máy đọc nhật ký, có thể lệch vài phần trăm. Nó đo *có làm* hay không, không đo *làm tốt* hay không.
- Số "có tiêu chí nghiệm thu" là mức tối thiểu: nhiều việc nhỏ dùng chung tiêu chí của việc mẹ nên bị đếm là thiếu.
- Với Codex, tôi chỉ đếm tiêu đề mục có hiện ra không. Một mục bị cắt giữa chừng vẫn tính là đủ, nên số thật có thể xấu hơn.
- Báo cáo hệ thống AI ghi lần rút gọn trước là ngày 6/10, còn 26 KB. Lịch sử git cho thấy đó là ngày 29/9, còn 24,5 KB.
