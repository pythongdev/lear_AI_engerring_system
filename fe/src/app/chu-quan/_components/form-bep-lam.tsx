"use client";
import { useState } from "react";
import { ChonTram, type MaTram } from "./chon-tram";
import { useDangGioBan, useDoiSoLuong, useGanNhom, useGanTram, type Mon } from "./du-lieu-san-pham";
import { useNhomGia } from "./du-lieu-menu-gia";
import { FormPhan, hongTu, OChu, type Hong, type LoiO } from "./form-phan";

type ThanhPhan = Mon["components"][number];

/** Số phần của từng thành phần. Mỗi số một lệnh; hỏng giữa chừng thì nói phần nào đã lưu, lưu lại chỉ gửi phần chưa lưu. */
export function FormSoPhan({ mon, xong, thoi }: { mon: Mon; xong: (chu: string) => void; thoi: () => void }) {
  const luu = useDoiSoLuong(mon.menu_item_id);
  const dangBan = useDangGioBan();
  const [so, setSo] = useState<Record<number, string>>({});
  const chu = (c: ThanhPhan) => so[c.menu_component_id] ?? String(c.quantity);
  const doi = mon.components.filter((c) => chu(c) !== String(c.quantity));
  const xet = () => {
    const l: LoiO = {};
    mon.components.forEach((c) => { if (!/^[1-9]\d*$/.test(chu(c)) || Number(chu(c)) > 2147483647) l[`so-${c.menu_component_id}`] = "Ghi số nguyên từ 1 trở lên."; });
    if (!Object.keys(l).length && !doi.length) l.chung = "Chưa đổi gì.";
    return l;
  };
  async function gui(reason: string): Promise<Hong | void> {
    const da: string[] = [];
    for (const c of doi) {
      const r = await luu.mutateAsync({ menu_component_id: c.menu_component_id, quantity: Number(chu(c)), reason });
      if (!r.ok) {
        const h = hongTu(r.failure);
        return { o: h.o === "quantity" ? `so-${c.menu_component_id}` : h.o, loi: [da.length ? `Đã lưu ${da.join(", ")}.` : "", `Chưa lưu ${c.component_name}.`, h.loi].filter(Boolean).join(" ") };
      }
      da.push(`${chu(c)} × ${c.component_name}`);
    }
    xong(`Đã lưu: ${da.join(", ")}.`);
  }
  return <FormPhan ten={`Đổi số lượng ${mon.item_name}`} nut="Lưu" cacO={mon.components.map((c) => `so-${c.menu_component_id}`)} xet={xet} gui={gui} thoi={thoi}>{(loi) => <>
    {mon.components.map((c) => <OChu key={c.menu_component_id} so nhan={`Số phần ${c.component_name}`} o={`so-${c.menu_component_id}`} loi={loi} value={chu(c)}
      onChange={(e) => setSo({ ...so, [c.menu_component_id]: e.target.value.trim() })} />)}
    {dangBan && <p className="rounded-xl bg-muted p-3">Quán đang bán. Lượt gọi sau khi lưu mới làm theo số mới, lượt đã gọi giữ số cũ.</p>}
  </>}</FormPhan>;
}

/** Thành phần chưa có trạm thì bếp không thấy việc; gắn thêm trạm ở đây (cửa của SMN-01). */
export function FormTram({ tp, xong, thoi }: { tp: ThanhPhan; xong: (chu: string) => void; thoi: () => void }) {
  const luu = useGanTram();
  const [chon, setChon] = useState<MaTram[]>([]);
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ menu_component_id: tp.menu_component_id, station_codes: chon, reason });
    if (!r.ok) return hongTu(r.failure);
    xong(`Đã gắn trạm cho ${tp.component_name}.`);
  }
  return <FormPhan ten={`Gắn trạm ${tp.component_name}`} nut="Lưu trạm" cacO={["station_codes"]} gui={gui} thoi={thoi}
    xet={(): LoiO => chon.length ? {} : { station_codes: "Chọn ít nhất một trạm." }}>{(loi) => <>
    <p className="font-medium">{tp.component_name}</p><ChonTram chon={chon} doi={setChon} loi={loi.station_codes} /></>}</FormPhan>;
}

/** Gắn thêm nhóm lựa chọn; nhóm đã gắn chỉ xem, gỡ là việc của SMN-17. */
export function FormKhachChon({ mon, xong, thoi }: { mon: Mon; xong: (chu: string) => void; thoi: () => void }) {
  const nhom = useNhomGia();
  const luu = useGanNhom(mon.menu_item_id);
  const [chon, setChon] = useState<number[]>([]);
  const cac = nhom.data?.option_groups ?? [];
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ option_group_ids: chon, reason });
    if (!r.ok) { const h = hongTu(r.failure); return h.o === "option_group_ids" ? { o: h.o, loi: "Có nhóm chỉ hiện sau khi khách chọn một lựa chọn ở nhóm khác. Gắn cả nhóm kia nữa." } : h; }
    xong(`Đã gắn ${cac.filter((g) => chon.includes(g.option_group_id)).map((g) => g.name).join(", ")}.`);
  }
  return <FormPhan ten={`Khách chọn ${mon.item_name}`} nut="Lưu nhóm" cacO={["option_group_ids"]} gui={gui} thoi={thoi}
    xet={(): LoiO => chon.length ? {} : { option_group_ids: "Tích ít nhất một nhóm." }}>{(loi) => <fieldset aria-describedby={loi.option_group_ids ? "loi-nhom" : undefined}>
    <legend className="font-medium">Gắn thêm nhóm</legend>
    {cac.map((g) => { const co = g.menu_item_ids.includes(mon.menu_item_id); return <label key={g.option_group_id} className="flex min-h-11 items-center gap-3">
      <input type="checkbox" className="size-5 accent-brand" checked={co || chon.includes(g.option_group_id)} disabled={co}
        onChange={(e) => setChon(e.target.checked ? [...chon, g.option_group_id] : chon.filter((x) => x !== g.option_group_id))} />
      <span>{g.name}{co && <>{" "}<span className="text-sm text-muted-foreground">đã gắn</span></>}</span></label>; })}
    {loi.option_group_ids && <p id="loi-nhom" role="alert" className="text-sm text-destructive">{loi.option_group_ids}</p>}
  </fieldset>}</FormPhan>;
}
