"use client";
// VDB-02 tách khỏi van-hanh.tsx: phép đếm theo cột và hai nút nhỏ mà các khối của trang Vận hành dùng chung. Chỉ cộng đếm, không cộng tiền.
import { ChevronDown } from "lucide-react";
import type { BangVanHanh } from "./du-lieu-van-hanh";
import { ngayThang } from "./gio-cho";
import { nhanBan } from "./nhan-ban";
import { cotVanHanh, demBanh, laBanh, tenCot, type CotVanHanh, type ThuVanHanh } from "./cot-van-hanh";

export const gio = (s: string) => new Date(s).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false });
export const gioPhut = (s: string) => gio(s).slice(0, 5);
export type CotHienThi = CotVanHanh | "Giò";
export const cotTongThieu = ["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"] as const;
export const cong = (items: ThuVanHanh[], field: "ordered" | "served" | "missing") => items.reduce((n, i) => n + i[field], 0);
export const thuCot = (items: ThuVanHanh[], cot: CotHienThi) => items.filter((i) => {
  const viTri = cotVanHanh(i);
  return cot === "Giò" ? viTri.cot === "Khác" && viTri.dong === "Giò" : viTri.cot === cot;
});
// VDB-01: bánh, trứng, giò đếm một số; canh và nước chấm kể tên riêng ("7 cái · 2 canh"). `gon` bỏ chữ *cái* ở chỗ chật.
export const phuCua = (items: ThuVanHanh[], f: "ordered" | "served" | "missing") => gonTheo(items.filter((i) => !laBanh(i)), f);
export function cauSo(items: ThuVanHanh[], f: "ordered" | "served" | "missing", gon = false) {
  const n = demBanh(items, f), phu = phuCua(items, f);
  return [(n || !phu) && (gon ? `${n}` : `${n} cái`), phu].filter(Boolean).join(" · ");
}
// Đếm theo cột như dòng gọn bàn sắp phục vụ (VH-08), với trường đếm chọn được: đặt hay đã ra.
export function gonTheo(items: ThuVanHanh[], f: "ordered" | "served" | "missing") { return demGon(items.map((i) => ({ ...i, ordered: i[f] }))); }
// VH-08: dòng gọn của bàn sắp phục vụ đếm `ordered` theo cột (bản thiết kế: "6 thịt · 4 mộc nhĩ · 2 trứng chín"), thay dòng
// món gọn theo lines của T-316 — chủ repo chốt bản thiết kế 2026-12-09. Chỉ đếm, không tính tiền.
export function demGon(items: ThuVanHanh[]) {
  const dem = new Map<string, number>();
  for (const c of tenCot) for (const i of items) {
    const { cot, dong } = cotVanHanh(i);
    if (cot !== c || i.ordered === 0) continue;
    const nhan = cot === "Khác" ? dong.toLowerCase() : cot === "Trứng" ? `trứng ${dong}` : cot.toLowerCase();
    dem.set(nhan, (dem.get(nhan) ?? 0) + i.ordered);
  }
  return [...dem].map(([nhan, n]) => `${n} ${nhan}`).join(" · ");
}
export const chuLuaChon = (os: { option_name: string }[]) => os.map((o) => o.option_name.toLowerCase()).join(" · ");
// VH-14 (chủ repo 2026-12-10): nút Ẩn/Hiện cả một vùng; mặc định mở, chỉ trên màn — ẩn không bỏ tick hay dữ liệu.
export function NutAnHien({ mo, doi, ten, vung }: { mo: boolean; doi: () => void; ten: string; vung: string }) {
  return <button type="button" className="vh-an-hien" aria-expanded={mo} aria-controls={vung} aria-label={`${mo ? "Ẩn" : "Hiện"} ${ten}`} onClick={doi}>
    {mo ? "Ẩn" : "Hiện"}<ChevronDown aria-hidden="true" className="vh-chev" />
  </button>;
}
/** VDB-04: câu nói phần chưa ra của bàn bỏ quên không nằm trong số bếp phải làm. Vận hành và Quản lý hôm nay dùng chung nên cùng một số. */
export function cauChuaCong({ phien, moc }: { phien: BangVanHanh["sessions"][number]; moc: string }) {
  if (!cong(phien.items, "missing")) return null;
  const n = demBanh(phien.items, "missing"), phu = phuCua(phien.items, "missing");
  return `Chưa cộng ${n ? `${n} cái` : phu} của ${nhanBan(phien)}, mở từ ${ngayThang(moc)}${n && phu ? ` (kèm ${phu})` : ""}`;
}
