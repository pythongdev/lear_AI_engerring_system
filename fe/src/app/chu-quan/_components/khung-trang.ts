// T-409 (chủ repo yêu cầu 2026-12-07): lớp bề rộng dùng chung của trang chủ quán — luật ở docs/product/4-fe/01-khung-fe.md
// §6 hàng *Bề rộng điện thoại*. Dưới sm: vỏ không lề ngang, thẻ sát hai mép (không bo góc, không viền hai bên), chữ ngoài
// thẻ giữ lề nhỏ. Từ sm trở lên giữ lề và thẻ như cũ.

/** Vỏ trang: chỉ thêm lề ngang từ sm; ghép với max-w-* và khoảng cách dọc của từng màn. */
export const voTrang = "mx-auto w-full min-w-0 py-4 sm:p-6";
/** Thẻ (Card) sát mép trên điện thoại: bỏ bo góc và vòng viền, chỉ giữ kẻ trên dưới. */
export const theSatMep = "max-sm:rounded-none max-sm:ring-0 max-sm:border-y";
/** Chữ đứng ngoài thẻ (tiêu đề, bộ chọn, câu tóm tắt): lề nhỏ trên điện thoại để không dính mép. */
export const leChu = "max-sm:px-3";

/** Viền ô nhập, ô tích và vòng chọn bàn phím từ 3:1 ở nền sáng. Token chung `--input`, `--ring` mới 1,26:1; đặt ở vỏ của màn để không đổi cả app (ADR-190, san-pham.md §6). */
export const vienRo = "not-dark:[--input:color-mix(in_oklab,var(--foreground)_55%,var(--background))] not-dark:[--ring:var(--foreground)]";
