"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { chiaNhan, chonNhom } from "@/components/shared/bo-soan-mon";
import type { DongGui, Menu } from "./du-lieu";

// YEUTHICHMOI-07 (U-139 đóng 2026-12-21, shop-facts §4.6 luật 7 *Sửa đổi*): dòng combo chia được số cái theo từng loại
// nhân. Mỗi món nhận nhân của combo một khung đếm; số cái mỗi món = số phần trong combo × số combo (03-ham-gia.md §1.1).
// Đây là đếm cái, không phải tiền: giá dòng vẫn chỉ từ báo giá.
type Combo = Menu["combos"][number];
type MonCombo = Combo["items"][number];
type Suat = NonNullable<DongGui["portions"]>[number];
/** menu_item_id của món nhận nhân → (mã lựa chọn Nhân → số cái). */
export type Chia = Record<number, Record<number, number>>;

export const nhomNhan = (m: MonCombo) => m.option_groups.find((g) => g.option_group_name === "Nhân");
export const comboCua = (d: DongGui, menu: Menu) => d.menu_combo_id === undefined ? undefined : menu.combos.find((c) => c.menu_combo_id === d.menu_combo_id);
export const coChia = (combo: Combo) => combo.items.some((m) => nhomNhan(m));
const xep = (ids: number[]) => [...ids].sort((a, b) => a - b);
const maNhan = (combo: Combo) => new Set(combo.items.flatMap((m) => nhomNhan(m)?.options.map((o) => o.menu_option_id) ?? []));
const soCaiCua = (m: MonCombo, quantity: number) => m.quantity * quantity;
const daChiaCua = (c: Record<number, number> = {}) => Object.values(c).reduce((n, v) => n + v, 0);

/** Lựa chọn các nhóm khác Nhân (Lượng nhân) — một bộ cho cả dòng khi chia. */
export function phuCua(d: DongGui, combo: Combo) {
  const nhan = maNhan(combo);
  return (d.portions ?? []).find((p) => p.option_ids.some((v) => !nhan.has(v)))?.option_ids.filter((v) => !nhan.has(v)) ?? [];
}

/** Lựa chọn của suất đầu mỗi món, gộp theo nhóm — dùng cho chế độ *Cùng một nhân*. */
export function idsChung(d: DongGui, combo: Combo) {
  const ids: number[] = [];
  for (const m of combo.items) {
    const p = d.portions?.find((s) => s.menu_item_id === m.menu_item_id);
    for (const v of p?.option_ids ?? []) {
      const g = m.option_groups.find((x) => x.options.some((o) => o.menu_option_id === v));
      if (g && !g.options.some((o) => ids.includes(o.menu_option_id))) ids.push(v);
    }
  }
  return ids;
}

/** Dòng có mọi suất nhận nhân cùng một bộ lựa chọn thì mở ở chế độ *Cùng một nhân*. */
export function dongMot(d: DongGui, combo: Combo) {
  const nhan = combo.items.filter((m) => nhomNhan(m)).map((m) => m.menu_item_id);
  const bo = new Set((d.portions ?? []).filter((p) => nhan.includes(p.menu_item_id)).map((p) => JSON.stringify(xep(p.option_ids))));
  return bo.size <= 1;
}

export function chiaTuDong(d: DongGui, combo: Combo): Chia {
  const chia: Chia = {};
  for (const m of combo.items) {
    const g = nhomNhan(m);
    if (!g) continue;
    const c: Record<number, number> = {};
    for (const p of d.portions ?? []) {
      if (p.menu_item_id !== m.menu_item_id) continue;
      const k = p.option_ids.find((v) => g.options.some((o) => o.menu_option_id === v));
      if (k !== undefined) c[k] = (c[k] ?? 0) + p.quantity;
    }
    chia[m.menu_item_id] = c;
  }
  return chia;
}

/** Suất gửi lên từ bảng chia; món chưa chia đủ gửi đúng số đã chia (dòng ấy chưa đem đi tính giá, chưa lưu được). */
export function suatTuChia(combo: Combo, quantity: number, chia: Chia, phu: number[]): Suat[] {
  return combo.items.flatMap((m) => {
    const g = nhomNhan(m), c = g ? chia[m.menu_item_id] : undefined;
    if (!g || !c) return [{ menu_item_id: m.menu_item_id, quantity: soCaiCua(m, quantity), option_ids: xep(chonNhom(m.option_groups, phu)) }];
    return g.options.filter((o) => (c[o.menu_option_id] ?? 0) > 0).map((o) => ({
      menu_item_id: m.menu_item_id, quantity: c[o.menu_option_id], option_ids: xep(chonNhom(m.option_groups, [...phu, o.menu_option_id])),
    }));
  });
}

/** *Hỗn hợp*: gọi đúng hàm rải của trang QR cho một combo, rồi nhân số combo (shop-facts §4.4: chia mỗi combo trước khi nhân). */
export function honHopChia(combo: Combo, quantity: number, phu: number[]): Chia {
  const chia: Chia = {};
  for (const p of chiaNhan(combo, phu, true)) {
    const g = nhomNhan(p.mon), k = g && p.option_ids.find((v) => g.options.some((o) => o.menu_option_id === v));
    if (k === undefined || k === null) continue;
    const c = chia[p.mon.menu_item_id] ??= {};
    c[k] = (c[k] ?? 0) + quantity;
  }
  return chia;
}

/** Đổi số combo của dòng đã chia: bớt thì gỡ từ cuối danh sách nhân (Mộc nhĩ trước); thêm thì để khách chia phần mới. */
export function doiSoChia(chia: Chia, combo: Combo, quantity: number): Chia {
  const moi: Chia = {};
  for (const m of combo.items) {
    const g = nhomNhan(m), c = chia[m.menu_item_id];
    if (!g || !c) continue;
    const ra = { ...c };
    let du = daChiaCua(ra) - soCaiCua(m, quantity);
    for (const o of [...g.options].reverse()) {
      if (du <= 0) break;
      const bot = Math.min(du, ra[o.menu_option_id] ?? 0);
      ra[o.menu_option_id] = (ra[o.menu_option_id] ?? 0) - bot; du -= bot;
    }
    moi[m.menu_item_id] = ra;
  }
  return moi;
}

/** Lý do chưa đi tiếp được, nêu tên món; rỗng khi dòng không chia hay đã chia đủ. */
export function thieuChia(d: DongGui, chia: Chia | undefined, menu: Menu) {
  const combo = comboCua(d, menu);
  if (!chia || !combo) return "";
  for (const m of combo.items) {
    if (!nhomNhan(m)) continue;
    const con = soCaiCua(m, d.quantity) - daChiaCua(chia[m.menu_item_id]);
    if (con > 0) return `${combo.name}: còn ${con} cái ${m.item_name.toLocaleLowerCase("vi")} chưa chọn nhân.`;
  }
  return "";
}

export function KhungChiaNhan({ mon, quantity, dem, disabled, doi }: {
  mon: MonCombo; quantity: number; dem: Record<number, number> | undefined; disabled: boolean; doi: (option_id: number, tang: boolean) => void;
}) {
  const g = nhomNhan(mon);
  if (!g) return null;
  const soCai = soCaiCua(mon, quantity), daChia = daChiaCua(dem), con = soCai - daChia, ten = mon.item_name.toLocaleLowerCase("vi");
  return <fieldset className="yt-chia" disabled={disabled} data-khoi="KhungChiaNhan">
    <legend>{mon.item_name} · {soCai} cái</legend>
    <ul aria-label={`Nhân của ${mon.item_name}`}>{g.options.map((o) => {
      const n = dem?.[o.menu_option_id] ?? 0, nhan = `cái ${ten} nhân ${o.option_name.toLocaleLowerCase("vi")}`;
      return <li key={o.menu_option_id} data-co={n > 0 || undefined}>
        <span>{o.option_name}</span>
        <Button type="button" variant="outline" size="icon" aria-label={`Bớt một ${nhan}`} disabled={n === 0} onClick={() => doi(o.menu_option_id, false)}><Minus aria-hidden="true" /></Button>
        <output aria-label={`Số ${nhan}`}>{n}</output>
        <Button type="button" variant="outline" size="icon" aria-label={`Thêm một ${nhan}`} disabled={con <= 0} onClick={() => doi(o.menu_option_id, true)}><Plus aria-hidden="true" /></Button>
      </li>;
    })}</ul>
    <div className="yt-chia-bar" aria-hidden="true"><i style={{ width: `${soCai ? Math.round(daChia / soCai * 100) : 0}%` }} /></div>
    <p className="yt-chia-sum" aria-live="polite" data-ok={con <= 0 || undefined}>{con > 0 ? `Còn ${con} cái chưa chọn nhân · đã chia ${daChia}/${soCai}` : `Đã chia đủ ${soCai}/${soCai} cái`}</p>
  </fieldset>;
}
