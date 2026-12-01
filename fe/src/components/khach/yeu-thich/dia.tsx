"use client";

import { useId } from "react";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import type { DongGui, Menu } from "./du-lieu";

// Nguồn: anh-san-pham.tsx; chỉ bỏ dấu/đ và khoảng trắng, không bỏ hậu tố tên món.
export const chuanHoa = (ten: string) => ten.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/đ/g, "d").trim().replace(/\s+/g, " ");
export const coNhan = (mon: Menu["items"][number]) => mon.option_groups.some((g) => chuanHoa(g.option_group_name) === "nhan");

export function demMon(lines: DongGui[], menu: Menu) {
  const mon = new Map<number, { id: number; ten: string; imageUrl?: string | null; quantity: number }>();
  for (const d of lines) {
    const combo = menu.combos.find((c) => c.menu_combo_id === d.menu_combo_id);
    // DongGui.portions đã được soSuat/dongGui nhân theo số combo; không nhân lần hai.
    const portions = d.menu_combo_id !== undefined ? d.portions ?? [] : [{ menu_item_id: d.menu_item_id!, quantity: d.quantity }];
    for (const p of portions) {
      const item = menu.items.find((m) => m.menu_item_id === p.menu_item_id) ?? combo?.items.find((m) => m.menu_item_id === p.menu_item_id);
      const cu = mon.get(p.menu_item_id);
      if (cu) cu.quantity += p.quantity;
      else mon.set(p.menu_item_id, { id: p.menu_item_id, ten: item?.item_name ?? "Món không còn trên thực đơn",
        imageUrl: menu.items.find((m) => m.menu_item_id === p.menu_item_id)?.image_url, quantity: p.quantity });
    }
  }
  return mon;
}

export function Dia({ lines, dangBay, menu }: { lines: DongGui[]; dangBay: DongGui[]; menu: Menu }) {
  const id = useId();
  const mon = demMon(lines, menu);
  for (const [key, p] of demMon(dangBay, menu)) {
    const cu = mon.get(key);
    if (cu) cu.quantity = Math.max(0, cu.quantity - p.quantity);
  }
  const banh = [...mon.values()].filter((m) => chuanHoa(m.ten) === "banh cuon").reduce((n, m) => n + m.quantity, 0);
  const kem = [...mon.values()].filter((m) => m.quantity > 0 && chuanHoa(m.ten) !== "banh cuon");
  const moTaKem = kem.map((m) => `${m.quantity} ${m.ten.toLocaleLowerCase("vi")}`).join(", ");
  const moTa = banh ? `Đĩa ${banh} cái bánh cuốn${moTaKem ? `, kèm ${moTaKem}` : ""}` : moTaKem ? `Đĩa có ${moTaKem}` : "Đĩa đang chờ bạn";
  const anh = banh ? String(Math.min(2, banh)) : "";
  return <section className="yt-builder-stage" aria-label="Đĩa món đã chọn">
    <p className="yt-eyebrow">TỪNG MÓN, THEO Ý BẠN</p>
    <div className="yt-plate-scene">
      <div className="yt-plate-frame" data-plate-target>
        {!banh && <svg viewBox="0 0 440 440" role="img" aria-label={moTa}>
          <defs><radialGradient id={`${id}-porcelain`}><stop stopColor="#fffdf4" /><stop offset=".78" stopColor="#f0e9d9" /><stop offset=".84" stopColor="#fffdf7" /><stop offset="1" stopColor="#c4c7c1" /></radialGradient></defs>
          <ellipse cx="225" cy="230" rx="202" ry="194" fill="#000" opacity=".16" />
          <circle cx="220" cy="220" r="198" fill={`url(#${id}-porcelain)`} stroke="#b9bcb1" strokeWidth="2" />
          <circle cx="220" cy="220" r="184" fill="none" stroke="var(--yt-accent)" opacity=".45" strokeWidth="2" />
          <circle cx="220" cy="220" r="170" fill="none" stroke="#c5bfae" />
          <path d="M72 138A170 170 0 0 1 316 82" fill="none" stroke="#fff" strokeWidth="6" opacity=".65" />
          <g fill="#82786c" textAnchor="middle"><text x="220" y="214" fontSize="17">Đĩa đang chờ bạn</text><text x="220" y="239" fontSize="12">Chạm món hoặc kéo vào đây</text></g>
        </svg>}
        {/* Ảnh đĩa tĩnh phải giữ src và data-anh để kiểm đúng luật T-383. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={anh} data-anh={anh} src={anh ? `/images/san-pham/dia-${anh}-banh.jpg` : undefined} alt={moTa} hidden={!anh} className="yt-plate-photo" draggable={false} />
        {banh >= 3 && <span key={banh} className="yt-plate-quantity" aria-hidden="true">×{banh}</span>}
      </div>
      {kem.length > 0 && <div className="yt-plate-extras" role="list" aria-label="Món kèm trên đĩa">{kem.map((m) =>
        <span key={m.id} role="listitem" className="yt-plate-extra" aria-label={`${m.quantity} ${m.ten}`}>
          <AnhSanPham ten={m.ten} imageUrl={m.imageUrl} className="yt-extra-image" /><span aria-hidden="true">×{m.quantity}</span>
        </span>)}</div>}
    </div>
    <p className="yt-plate-caption yt-muted">{moTa}</p>
  </section>;
}
