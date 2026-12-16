// T-502 (chủ repo 2026-12-16): trạng thái mở của bảng *Trợ lý bánh cuốn* dùng chung giữa mục *Chat* của ThanhTabKhach
// và OChatKhach (gắn ở layout gốc) — hai cây React khác nhau nên giữ ở một kho nhỏ đọc bằng useSyncExternalStore.
import { useSyncExternalStore } from "react";

const KHUNG_NOI_BO = ["/quay", "/tram", "/chu-quan"];
export const ID_BANG_CHAT = "tro-ly-banh-cuon";

// Cùng cờ và cùng ba khung nội bộ với OChatKhach (CHAT-07): mục Chat chỉ hiện khi bảng chat có thể mở.
export function chatKhachBat(path: string | null): boolean {
  return process.env.NEXT_PUBLIC_CHAT_ENABLED === "true" && !KHUNG_NOI_BO.some((p) => path?.startsWith(p));
}

let mo = false;
const nghe = new Set<() => void>();
export function datChatMo(v: boolean) {
  if (mo === v) return;
  mo = v;
  nghe.forEach((f) => f());
}
function dangKy(f: () => void) { nghe.add(f); return () => { nghe.delete(f); }; }
export function useChatMo(): boolean {
  return useSyncExternalStore(dangKy, () => mo, () => false);
}
