import type { BangVanHanh } from "./du-lieu-van-hanh";

type Phien = BangVanHanh["sessions"][number];
// VH-16: nhãn bàn theo bản thiết kế — "Bàn 07", bàn ghép "Bàn 05 + 06"; hàng so sánh "B07". Chỉ là cách hiện nhãn backend trả.
export const soBan = (nhan: string) => /^\d$/.test(nhan.trim()) ? nhan.trim().padStart(2, "0") : nhan.trim();
export const tenBanHien = (nhan: string) => /^bàn\b/i.test(nhan.trim()) ? nhan.trim() : `Bàn ${soBan(nhan)}`;
export const nhanBan = (p: Phien) => tenBanHien(p.tables.map((b) => soBan(b.label)).join(" + "));

/** Nơi nhận focus khi đóng một ngăn mở từ *Việc khác* (VDB-08): nút mở nó đã mất, nên về nút *Việc khác* của thẻ, không có thì về thẻ. */
export const veThe = (maPhien: number) => () => {
  const the = document.getElementById(`vh-ban-${maPhien}`);
  return the?.querySelector<HTMLElement>("[data-viec-khac]") ?? the;
};
