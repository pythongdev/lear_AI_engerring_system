"use client";
// SMN-03: đổi giá gốc hay phụ thu thì nói ngay món nào đổi theo, combo nào không (giá combo đặt riêng, shop-facts §8.9),
// và hỏi lại một lần khi giá lệch lớn. Dùng chung cho form ở Sản phẩm và Menu & giá.
import { useState } from "react";
import { useDangGioBan, useSanPham } from "./du-lieu-san-pham";
import { useCombo } from "./du-lieu-danh-muc-combo";
import { tienGia, useNhomGia } from "./du-lieu-menu-gia";
import { soHaiGia } from "./so-hai-gia";

const laSo = (chu: string) => /^\d+$/.test(chu.trim()) && Number.isSafeInteger(Number(chu));

/** Chốt hỏi lại: lần bấm lưu đầu với một giá lệch lớn chỉ hỏi, bấm lần nữa với đúng giá ấy mới gửi. */
export function useHoiLaiGia(giaCu: number | undefined, chuMoi: string) {
  const [daHoi, setDaHoi] = useState<string | null>(null);
  const so = giaCu !== undefined && laSo(chuMoi) ? soHaiGia(giaCu, Number(chuMoi)) : null;
  return {
    /** true = dừng lại, vừa hỏi; false = gửi được. */
    phaiHoi: () => {
      if (!so?.hoiLai || daHoi === chuMoi.trim()) return false;
      setDaHoi(chuMoi.trim());
      return true;
    },
    quen: () => setDaHoi(null),
    khoi: giaCu === undefined ? null : <>
      <p className="text-sm">Đang là {tienGia(giaCu)}.{so && Number(chuMoi) !== giaCu && <> Giá mới {tienGia(Number(chuMoi))}, <strong>{so.muc}</strong>.</>}</p>
      {so?.hoiLai && daHoi === chuMoi.trim() && <p role="alert" className="text-sm font-medium text-destructive">
        Giá mới lệch {so.hoiLai}: {tienGia(giaCu)} thành {tienGia(Number(chuMoi))}. Đúng ý bạn thì bấm lưu lần nữa.</p>}
    </>,
  };
}

function Khoi({ keoTheo, combo, khongCombo }: { keoTheo: string[] | null; combo: { id: number; chu: string }[] | null; khongCombo: string }) {
  const dangBan = useDangGioBan();
  return <div className="space-y-3 text-sm">
    <div><p className="font-medium">Đổi ngay</p>
      <p>{keoTheo === null ? "Chưa đọc được món nào đổi theo." : keoTheo.length ? keoTheo.join(", ") : "Không món đang bán nào dùng."}</p></div>
    <div><p className="font-medium">Không đổi theo, sửa ở Combo ngoài giờ bán</p>
      {combo === null ? <p>Chưa đọc được combo nào giữ giá cũ.</p> : combo.length === 0 ? <p>{khongCombo}</p>
        : <ul aria-label="Combo không đổi theo" className="list-disc pl-5">{combo.map((c) => <li key={c.id}>{c.chu}</li>)}</ul>}</div>
    {dangBan && <p className="rounded-xl bg-muted p-3 text-base">Quán đang bán. Lượt gọi sau khi lưu tính giá mới, lượt đã gọi giữ giá cũ.</p>}
  </div>;
}
function useMonVaCombo() {
  const sanPham = useSanPham(30_000);
  const combo = useCombo(30_000);
  const mon = sanPham.data && !sanPham.isError
    ? [...sanPham.data.categories.flatMap((d) => d.items), ...sanPham.data.uncategorized_items] : null;
  const combos = combo.data && !combo.isError ? combo.data.combos.filter((c) => c.hidden_at === null) : null;
  return { mon, combos, dangDoc: sanPham.isPending || combo.isPending };
}

export function KeoTheoGiaGoc({ thanhPhanId }: { thanhPhanId: number }) {
  const { mon, combos, dangDoc } = useMonVaCombo();
  if (dangDoc) return <p role="status" className="text-sm">Đang đọc món và combo dùng thành phần này…</p>;
  const dung = mon?.filter((m) => m.components.some((t) => t.menu_component_id === thanhPhanId)) ?? null;
  const ids = new Set(dung?.map((m) => m.menu_item_id));
  return <Khoi keoTheo={dung && dung.filter((m) => !m.discontinued).map((m) => m.item_name)} khongCombo="Không combo nào dùng."
    combo={dung && combos && combos.filter((c) => c.items.some((x) => ids.has(x.menu_item_id)))
      .map((c) => ({ id: c.menu_combo_id, chu: `${c.name}, đang bán ${tienGia(c.price_vnd)}` }))} />;
}

export function KeoTheoPhuThu({ luaChonId }: { luaChonId: number }) {
  const { mon, combos, dangDoc } = useMonVaCombo();
  const nhom = useNhomGia();
  if (dangDoc || nhom.isPending) return <p role="status" className="text-sm">Đang đọc món và combo có lựa chọn này…</p>;
  const g = nhom.isError ? undefined : nhom.data.option_groups.find((x) => x.options.some((o) => o.menu_option_id === luaChonId));
  const ids = g && new Set(g.menu_item_ids);
  return <Khoi keoTheo={ids && mon ? mon.filter((m) => !m.discontinued && ids.has(m.menu_item_id)).map((m) => m.item_name) : null}
    khongCombo="Không combo nào có lựa chọn này."
    combo={ids && combos ? combos.flatMap((c) => {
      const cua = c.items.filter((x) => ids.has(x.menu_item_id));
      const muc = cua.map((x) => ({ ten: x.item_name, chu: `+${tienGia(x.surcharges.find((s) => s.menu_option_id === luaChonId)?.surcharge_vnd ?? 0)}` }));
      if (muc.length === 0) return [];
      const motMuc = new Set(muc.map((m) => m.chu)).size === 1;
      return [{ id: c.menu_combo_id, chu: motMuc ? `${c.name}, giữ mức ${muc[0].chu}` : `${c.name}, giữ mức ${muc.map((m) => `${m.ten} ${m.chu}`).join(", ")}` }];
    }) : null} />;
}
