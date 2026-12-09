"use client";

import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { DongGui, Menu } from "./du-lieu";
import { giaMon, MoTaDong, ThanhPhanDong, tenDong } from "./the";

export function TheChon({ dong, menu, disabled, quantity, them, children, daThich = false }: {
  dong: DongGui; menu: Menu; disabled: boolean; quantity: number; them: (source: HTMLElement) => void; children?: ReactNode; daThich?: boolean;
}) {
  const ten = tenDong(dong, menu);
  const mon = menu.items.find((m) => m.menu_item_id === dong.menu_item_id);
  const combo = menu.combos.find((c) => c.menu_combo_id === dong.menu_combo_id);
  return <section className="yt-food-choice" data-count={quantity} aria-label={`Lựa chọn ${ten}`}>
    <button type="button" className="yt-food-add" aria-label={`Thêm ${ten}`} disabled={disabled} onClick={(e) => them(e.currentTarget)}
      draggable={!disabled} onDragStart={(e) => { e.dataTransfer.setData("text/plain", JSON.stringify(dong)); e.dataTransfer.effectAllowed = "copy"; }}>
      <span data-food-image><AnhSanPham ten={ten} combo={!!combo} imageUrl={mon?.image_url} className="yt-food-image" /></span>
      <h3>{ten}</h3><span className="yt-price">{combo ? tien(combo.price_vnd) : mon ? giaMon(mon) : null}</span>
      {quantity > 0 && <span className="yt-choice-count" aria-hidden="true">{quantity}</span>}
      <span className="yt-choice-plus" aria-hidden="true"><Plus /></span>
    </button>
    {combo ? <ThanhPhanDong dong={dong} menu={menu} /> : daThich && <MoTaDong dong={dong} menu={menu} />}
    {children}
  </section>;
}
