"use client";
// SMN-09: ba mức khách hay trả (nhân mặc định, chay, nhiều nhân) của mỗi combo. Mức nào là lựa chọn nào đọc từ cờ và điều kiện
// mở nhóm trong GET /menu, không theo tên; mọi số do backend tính trong MỘT POST /price-quotes cho cả danh sách.
import { useQuery } from "@tanstack/react-query";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { khoaMenuGia, useMenuGia } from "./du-lieu-menu-gia";

type Nhom = components["schemas"]["MenuOptionGroup"];
export type TenMuc = "macDinh" | "chay" | "nhieu";
type ToHop = { ten: string; option_ids: number[] };
type MotGia = { ten: string; gia: number };
/** `rieng`: loại nhân có mức cộng khác nhân mặc định, mỗi loại một dòng, để không giá nào bị giấu. */
export type GiaTheoNhan = Record<TenMuc, MotGia | undefined> & { rieng: { ten: string; macDinh?: number; nhieu?: number }[] };

/** Tổ hợp lựa chọn của ba mức. *Chay* là lựa chọn không mở nhóm lượng; *nhiều* là lượng khác mặc định. Mức trùng mặc định hay không có thì vắng. */
export function baMuc(cacNhom: Nhom[]): { macDinh: ToHop; chay?: ToHop; nhieu?: ToHop; nhanMacDinh?: number; nhanKhac: Nhom["options"] } {
  const thuTu = [...cacNhom.filter((g) => !g.prerequisite_option_ids.length), ...cacNhom.filter((g) => g.prerequisite_option_ids.length)];
  const chon = (ep: number[]) => thuTu.reduce<number[]>((da, g) => {
    if (g.prerequisite_option_ids.length && !g.prerequisite_option_ids.some((id) => da.includes(id))) return da;
    const o = g.options.find((x) => ep.includes(x.menu_option_id)) ?? g.options.find((x) => x.is_default) ?? g.options[0];
    return o ? [...da, o.menu_option_id] : da;
  }, []);
  const luong = cacNhom.find((g) => g.prerequisite_option_ids.length);
  const mo = (id: number) => !!luong?.prerequisite_option_ids.includes(id);
  const nhan = luong && cacNhom.find((g) => g !== luong && g.options.some((o) => mo(o.menu_option_id)));
  const sanCo = nhan?.options.find((o) => o.is_default);
  const macDinh = { ten: sanCo?.option_name ?? "", option_ids: chon([]) };
  if (!luong || !nhan) return { macDinh, nhanKhac: [] };
  const chay = nhan.options.find((o) => !mo(o.menu_option_id));
  const nhieu = luong.options.find((o) => !o.is_default);
  const nhanCoLuong = sanCo && mo(sanCo.menu_option_id) ? sanCo : nhan.options.find((o) => mo(o.menu_option_id));
  return { macDinh, nhanMacDinh: sanCo?.menu_option_id, nhanKhac: nhan.options.filter((o) => !o.is_default && mo(o.menu_option_id)),
    chay: chay && !chay.is_default ? { ten: chay.option_name, option_ids: chon([chay.menu_option_id]) } : undefined,
    nhieu: nhieu && nhanCoLuong ? { ten: nhieu.option_name, option_ids: chon([nhanCoLuong.menu_option_id, nhieu.menu_option_id]) } : undefined };
}

type MonLe = Pick<components["schemas"]["MenuItem"], "option_groups" | "prices">;
/** Dòng giá của một món lẻ: dòng đầu là ba mức; tổ hợp nào giá khác mức cùng cột thì thêm một dòng mang tên lựa chọn. Chỉ so, không tính. */
export function dongGiaMon(mon: MonLe): { ten: string; gia: Partial<Record<TenMuc, number>> }[] {
  const muc = baMuc(mon.option_groups);
  const cua = (ids: number[]) => mon.prices.find((p) => p.option_ids.length === ids.length && ids.every((id) => p.option_ids.includes(id)))?.unit_price_vnd;
  const goc: Partial<Record<TenMuc, number>> = { macDinh: cua(muc.macDinh.option_ids) ?? mon.prices[0]?.unit_price_vnd, chay: muc.chay && cua(muc.chay.option_ids), nhieu: muc.nhieu && cua(muc.nhieu.option_ids) };
  const luong = mon.option_groups.find((g) => g.prerequisite_option_ids.length);
  const laLuong = (id: number) => !!luong?.options.some((o) => o.menu_option_id === id);
  const moLuong = (id: number) => !!luong?.prerequisite_option_ids.includes(id);
  const nhieuId = muc.nhieu?.option_ids.find(laLuong);
  const ten = new Map(mon.option_groups.flatMap((g) => g.options.map((o) => [o.menu_option_id, o.option_name] as const)));
  const cac = mon.prices.map((p) => {
    const cot: TenMuc = muc.chay && !p.option_ids.some(laLuong) && !p.option_ids.some(moLuong) ? "chay" : nhieuId !== undefined && p.option_ids.includes(nhieuId) ? "nhieu" : "macDinh";
    const chuan = muc[cot]?.option_ids ?? [];
    const khac = p.option_ids.filter((id) => !chuan.includes(id) && !(cot === "macDinh" && muc.macDinh.option_ids.includes(id)));
    return { cot, gia: p.unit_price_vnd, ten: khac.map((id) => ten.get(id)).join(", ") };
  });
  const lech = new Set(cac.filter((x) => x.ten && x.gia !== goc[x.cot]).map((x) => x.ten));
  return [{ ten: "", gia: goc }, ...[...lech].map((t) => ({ ten: t, gia: Object.fromEntries(cac.filter((x) => x.ten === t).map((x) => [x.cot, x.gia])) }))];
}

/** Giá ba mức của mọi combo khách đang thấy, theo menu_combo_id. Đọc hỏng thì không có số nào. */
export function useGiaCombo() {
  const api = useApi();
  const menu = useMenuGia();
  const hoi = (menu.data?.combos ?? []).flatMap((c) => {
    const mon = c.items.map((m) => ({ m, muc: baMuc(m.option_groups) }));
    const dongHoi = (muc: TenMuc, ten: string, rieng: string, chon: (x: (typeof mon)[number]) => number[]) => ({ id: c.menu_combo_id, muc, ten, rieng, line: { menu_combo_id: c.menu_combo_id, quantity: 1,
      portions: mon.map((x) => ({ menu_item_id: x.m.menu_item_id, quantity: x.m.quantity, option_ids: chon(x) })) } });
    // Loại nhân có mức cộng khác nhân mặc định ở ít nhất một món thì phải hỏi giá riêng.
    const rieng = new Map<string, Set<number>>();
    for (const { m, muc } of mon) for (const o of muc.nhanKhac) {
      const cong = (id?: number) => m.surcharges.find((s) => s.menu_option_id === id)?.surcharge_vnd ?? 0;
      if (cong(o.menu_option_id) !== cong(muc.nhanMacDinh)) rieng.set(o.option_name, (rieng.get(o.option_name) ?? new Set()).add(o.menu_option_id));
    }
    const doiNhan = (ids: number[], sang: Set<number>, x: (typeof mon)[number]) => { const o = x.muc.nhanKhac.find((k) => sang.has(k.menu_option_id)); return o ? ids.map((id) => id === x.muc.nhanMacDinh ? o.menu_option_id : id) : ids; };
    const them = [...rieng].flatMap(([ten, ids]) => (["macDinh", "nhieu"] as const).filter((muc) => mon.some((x) => x.muc[muc]))
      .map((muc) => dongHoi(muc, ten, ten, (x) => doiNhan((x.muc[muc] ?? x.muc.macDinh).option_ids, ids, x))));
    return [...(["macDinh", "chay", "nhieu"] as const).flatMap((muc) => {
      const ten = mon.map((x) => x.muc[muc]?.ten).find((t) => t !== undefined && t !== "") ?? "";
      if (muc !== "macDinh" && !ten) return [];
      return [dongHoi(muc, ten, "", (x) => (x.muc[muc] ?? x.muc.macDinh).option_ids)];
    }), ...them];
  });
  const lines = hoi.map((h) => h.line);
  const gia = useQuery({ queryKey: [...khoaMenuGia[1], "combo-theo-nhan", lines], enabled: lines.length > 0, retry: false, queryFn: async () => {
    const r = await call(api.POST("/price-quotes", { body: { lines } }));
    if (!r.ok) throw r.failure;
    if (r.data.lines.length !== lines.length) throw new Error("Thiếu dòng tính thử.");
    return r.data.lines.map((l) => l.line_total_vnd);
  } });
  const theoCombo = new Map<number, GiaTheoNhan>();
  if (!menu.isError && !gia.isError && gia.data) hoi.forEach((h, i) => {
    const c = theoCombo.get(h.id) ?? { macDinh: undefined, chay: undefined, nhieu: undefined, rieng: [] };
    const so = gia.data[i];
    if (!h.rieng) c[h.muc] = { ten: h.ten, gia: so };
    else { const d = c.rieng.find((x) => x.ten === h.rieng); if (d) d[h.muc as "macDinh" | "nhieu"] = so; else c.rieng.push({ ten: h.rieng, [h.muc]: so }); }
    theoCombo.set(h.id, c);
  });
  return { theoCombo, loi: menu.isError || gia.isError, dangDoc: !menu.isError && !gia.isError && (menu.isPending || (lines.length > 0 && gia.isPending)),
    docLai: () => { void menu.refetch(); if (lines.length) void gia.refetch(); } };
}
