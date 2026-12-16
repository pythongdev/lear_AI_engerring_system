"use client";

import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnhSanPham } from "@/app/chu-quan/_components/anh-san-pham";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { DongGui, Menu } from "./du-lieu";
import { giaMon, MoTaDong, ThanhPhanDong, tenDong } from "./the";

// Nguồn: anh-san-pham.tsx; chỉ bỏ dấu/đ và khoảng trắng, không bỏ hậu tố tên món (chuyển từ dia.tsx, T-508).
const chuanHoa = (ten: string) => ten.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/đ/g, "d").trim().replace(/\s+/g, " ");
export const coNhan = (mon: Menu["items"][number]) => mon.option_groups.some((g) => chuanHoa(g.option_group_name) === "nhan");

export function TheChon({ dong, menu, disabled, quantity, them, children, daThich = false }: {
  dong: DongGui; menu: Menu; disabled: boolean; quantity: number; them: () => void; children?: ReactNode; daThich?: boolean;
}) {
  const ten = tenDong(dong, menu);
  const mon = menu.items.find((m) => m.menu_item_id === dong.menu_item_id);
  const combo = menu.combos.find((c) => c.menu_combo_id === dong.menu_combo_id);
  return <section className="yt-food-choice" data-count={quantity} aria-label={`Lựa chọn ${ten}`}>
    <button type="button" className="yt-food-add" aria-label={`Thêm ${ten}`} disabled={disabled} onClick={() => them()}>
      <span data-food-image><AnhSanPham ten={ten} combo={!!combo} imageUrl={mon?.image_url} className="yt-food-image" /></span>
      <h3>{ten}</h3><span className="yt-price">{combo ? tien(combo.price_vnd) : mon ? giaMon(mon) : null}</span>
      {quantity > 0 && <span className="yt-choice-count" aria-hidden="true">{quantity}</span>}
      <span className="yt-choice-plus" aria-hidden="true"><Plus /></span>
    </button>
    {combo ? <ThanhPhanDong dong={dong} menu={menu} /> : daThich && <MoTaDong dong={dong} menu={menu} />}
    {children}
  </section>;
}

// YEUTHICH-09: món kèm có đúng một nhóm lựa chọn không điều kiện (thực đơn hiện tại: canh, nhóm Rau) đếm theo từng lựa chọn;
// mỗi lựa chọn có số > 0 là một dòng phiếu. Tên món, tên nhóm, tên lựa chọn đều đọc từ GET /menu.
export const demTheoLuaChon = (m: Menu["items"][number]) => m.option_groups.length === 1 && !m.option_groups[0].prerequisite_option_ids.length;

export function KhungDemLuaChon({ mon, dem, disabled, doi }: {
  mon: Menu["items"][number]; dem: (option_id: number) => number; disabled: (option_id: number, tang: boolean) => boolean;
  doi: (option_id: number, tang: boolean) => void;
}) {
  const nhom = mon.option_groups[0];
  const mienPhi = mon.prices.length > 0 && mon.prices.every((p) => p.unit_price_vnd === 0);
  const thuong = (v: string) => v.toLocaleLowerCase("vi");
  const tong = nhom.options.reduce((n, o) => n + dem(o.menu_option_id), 0);
  return <section className="yt-count-frame" aria-label={mon.item_name}>
    <div className="yt-count-head"><span className="yt-count-thumb"><AnhSanPham ten={mon.item_name} imageUrl={mon.image_url} className="yt-food-image" /></span>
      <div><h3>{mon.item_name}</h3>{mienPhi && <span className="yt-line-badge" data-kind="mon">Miễn phí</span>}</div></div>
    {mienPhi && <p className="yt-muted">Chọn bao nhiêu bát cũng được, mỗi bát một mức {thuong(nhom.option_group_name)}.</p>}
    <ul aria-label={`${nhom.option_group_name} của ${mon.item_name}`}>{nhom.options.map((o) => {
      const n = dem(o.menu_option_id), ten = `${thuong(mon.item_name)} ${thuong(o.option_name)}`;
      return <li key={o.menu_option_id}>
        <span className="yt-count-name">{o.option_name}{o.is_default && <span className="yt-muted"> (mặc định)</span>}</span>
        <Button type="button" variant="outline" size="icon" aria-label={`Bớt một bát ${ten}`} disabled={n === 0 || disabled(o.menu_option_id, false)} onClick={() => doi(o.menu_option_id, false)}><Minus aria-hidden="true" /></Button>
        <output aria-live="polite" aria-label={`Số bát ${ten}`}>{n}</output>
        <Button type="button" variant="outline" size="icon" aria-label={`Thêm một bát ${ten}`} disabled={disabled(o.menu_option_id, true)} onClick={() => doi(o.menu_option_id, true)}><Plus aria-hidden="true" /></Button>
      </li>;
    })}</ul>
    <p className="yt-count-total">Tổng: {tong} bát</p>
  </section>;
}
