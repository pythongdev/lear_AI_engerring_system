import type { components } from "@/lib/api/schema";

/** Combo đã đặt mức cho nhóm mà món không còn mang (SMN-17): nói ra, kẻo chủ quán tưởng mức vẫn tính. */
export function NhomDaGo({ m }: { m: components["schemas"]["MenuComboItem"] }) {
  if (m.detached_option_groups.length === 0) return null;
  return <p className="text-sm [overflow-wrap:anywhere]">{m.item_name} đã gỡ nhóm {m.detached_option_groups.join(", ")}. Mức phụ thu combo đặt cho nhóm ấy không còn tính, gắn lại nhóm vào món thì tính lại.</p>;
}
