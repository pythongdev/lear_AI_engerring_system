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
export type GiaTheoNhan = Record<TenMuc, { ten: string; gia: number } | undefined>;

/** Tổ hợp lựa chọn của ba mức. *Chay* là lựa chọn không mở nhóm lượng; *nhiều* là lượng khác mặc định. Mức trùng mặc định hay không có thì vắng. */
export function baMuc(cacNhom: Nhom[]): { macDinh: ToHop; chay?: ToHop; nhieu?: ToHop } {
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
  if (!luong || !nhan) return { macDinh };
  const chay = nhan.options.find((o) => !mo(o.menu_option_id));
  const nhieu = luong.options.find((o) => !o.is_default);
  const nhanCoLuong = sanCo && mo(sanCo.menu_option_id) ? sanCo : nhan.options.find((o) => mo(o.menu_option_id));
  return { macDinh,
    chay: chay && !chay.is_default ? { ten: chay.option_name, option_ids: chon([chay.menu_option_id]) } : undefined,
    nhieu: nhieu && nhanCoLuong ? { ten: nhieu.option_name, option_ids: chon([nhanCoLuong.menu_option_id, nhieu.menu_option_id]) } : undefined };
}

/** Giá ba mức của mọi combo khách đang thấy, theo menu_combo_id. Đọc hỏng thì không có số nào. */
export function useGiaCombo() {
  const api = useApi();
  const menu = useMenuGia();
  const hoi = (menu.data?.combos ?? []).flatMap((c) => {
    const mon = c.items.map((m) => ({ m, muc: baMuc(m.option_groups) }));
    return (["macDinh", "chay", "nhieu"] as const).flatMap((muc) => {
      const ten = mon.map((x) => x.muc[muc]?.ten).find((t) => t !== undefined && t !== "") ?? "";
      if (muc !== "macDinh" && !ten) return [];
      return [{ id: c.menu_combo_id, muc, ten, line: { menu_combo_id: c.menu_combo_id, quantity: 1,
        portions: mon.map((x) => ({ menu_item_id: x.m.menu_item_id, quantity: x.m.quantity, option_ids: (x.muc[muc] ?? x.muc.macDinh).option_ids })) } }];
    });
  });
  const lines = hoi.map((h) => h.line);
  const gia = useQuery({ queryKey: [...khoaMenuGia[1], "combo-theo-nhan", lines], enabled: lines.length > 0, retry: false, queryFn: async () => {
    const r = await call(api.POST("/price-quotes", { body: { lines } }));
    if (!r.ok) throw r.failure;
    if (r.data.lines.length !== lines.length) throw new Error("Thiếu dòng tính thử.");
    return r.data.lines.map((l) => l.line_total_vnd);
  } });
  const theoCombo = new Map<number, GiaTheoNhan>();
  if (!menu.isError && !gia.isError && gia.data) hoi.forEach((h, i) => theoCombo.set(h.id, { ...(theoCombo.get(h.id) ?? { macDinh: undefined, chay: undefined, nhieu: undefined }), [h.muc]: { ten: h.ten, gia: gia.data[i] } }));
  return { theoCombo, loi: menu.isError || gia.isError, dangDoc: !menu.isError && !gia.isError && (menu.isPending || (lines.length > 0 && gia.isPending)),
    docLai: () => { void menu.refetch(); if (lines.length) void gia.refetch(); } };
}
