"use client";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChonTram, tenCacTram, type MaTram } from "./chon-tram";
import { useDangGioBan, useLuuNhom, useLuuThanhPhan, useLuuTram, type Mon } from "./du-lieu-san-pham";
import { useNhomGia } from "./du-lieu-menu-gia";
import { FormPhan, hongTu, OChu, type Hong, type LoiO } from "./form-phan";

type ThanhPhan = Mon["components"][number];
const CON_MOT = "Món phải còn ít nhất một thành phần. Không bán món này nữa thì dùng Ngừng bán.";

/** Số phần, thêm thành phần có sẵn và gỡ, tất cả một lần lưu một lý do (SMN-17 A5): hỏng một chỗ thì chưa gì được lưu. */
export function FormSoPhan({ mon, thanhPhan, themDuoc, xong, thoi }: { mon: Mon; thanhPhan: ThanhPhan[]; themDuoc: boolean; xong: (chu: string) => void; thoi: () => void }) {
  const luu = useLuuThanhPhan(mon.menu_item_id);
  const dangBan = useDangGioBan(), idThem = useId();
  const [so, setSo] = useState<Record<number, string>>({});
  const [go, setGo] = useState<number[]>([]);
  const [them, setThem] = useState<ThanhPhan[]>([]);
  // Người khác vừa thêm đúng thành phần ấy và danh sách đã đọc lại: dòng thêm thành dòng đang có, số đang ghi còn nguyên.
  const co = new Set(mon.components.map((c) => c.menu_component_id));
  const moi = them.filter((c) => !co.has(c.menu_component_id));
  const cac = [...mon.components, ...moi];
  const chu = (c: ThanhPhan) => so[c.menu_component_id] ?? (co.has(c.menu_component_id) ? String(c.quantity) : "1");
  const boRoi = (c: ThanhPhan) => go.includes(c.menu_component_id);
  const doi = cac.filter((c) => boRoi(c) || !co.has(c.menu_component_id) || chu(c) !== String(c.quantity));
  const o = (c: ThanhPhan) => `so-${c.menu_component_id}`;
  const conChon = thanhPhan.filter((c) => !cac.some((x) => x.menu_component_id === c.menu_component_id));
  const xet = () => {
    const l: LoiO = {};
    cac.forEach((c) => { if (!boRoi(c) && (!/^[1-9]\d*$/.test(chu(c)) || Number(chu(c)) > 2147483647)) l[o(c)] = "Ghi số nguyên từ 1 trở lên."; });
    if (cac.every(boRoi)) l.chung = CON_MOT;
    else if (!Object.keys(l).length && !doi.length) l.chung = "Chưa đổi gì.";
    return l;
  };
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ components: doi.map((c) => ({ menu_component_id: c.menu_component_id, quantity: boRoi(c) ? 0 : Number(chu(c)) })), reason });
    if (!r.ok) {
      const h = hongTu(r.failure), m = /^components\.(\d+)\.(\w+)$/.exec(h.o ?? ""), c = m && doi[Number(m[1])];
      if (!c) return h;
      // Biểu mẫu đã xét số, nên lời từ chối ở ô thành phần là một trong hai lý do dưới.
      return { o: o(c), loi: m[2] === "quantity" ? "Ghi số nguyên từ 1 trở lên." : c.takes_filling ? `${c.component_name} nhận nhân mà món chưa có nhóm để khách chọn nhân. Gắn nhóm cho món trước.` : `${c.component_name} chưa có trạm nào nên chưa thêm được.` };
    }
    xong(`${doi.map((c) => boRoi(c) ? `đã gỡ ${c.component_name}` : `${chu(c)} × ${c.component_name}`).join(", ").replace(/^đ/, "Đ")}.`);
  }
  return <FormPhan ten={`Sửa bếp làm ${mon.item_name}`} nut="Lưu" cacO={cac.map(o)} xet={xet} gui={gui} thoi={thoi}>{(loi) => <>
    {cac.map((c) => { const cu = co.has(c.menu_component_id); return boRoi(c)
      ? <div key={c.menu_component_id} className="flex min-h-11 items-center justify-between gap-3"><p><s>{c.component_name}</s> <span className="text-sm text-muted-foreground">sẽ gỡ khi lưu</span></p>
        <Button type="button" variant="outline" className="min-h-11 shrink-0" aria-label={`Giữ lại ${c.component_name}`} onClick={() => setGo(go.filter((x) => x !== c.menu_component_id))}>Giữ lại</Button></div>
      : <div key={c.menu_component_id} className="grid grid-cols-[1fr_auto] items-end gap-2">
        <OChu so nhan={`Số phần ${c.component_name}`} o={o(c)} loi={loi} value={chu(c)} onChange={(e) => setSo({ ...so, [c.menu_component_id]: e.target.value.trim() })} />
        <Button type="button" variant="outline" className={loi[o(c)] ? "min-h-11 self-center" : "min-h-11"} aria-label={`${cu ? "Gỡ" : "Bỏ"} ${c.component_name}`}
          onClick={() => cu ? setGo([...go, c.menu_component_id]) : setThem(them.filter((x) => x !== c))}>{cu ? "Gỡ" : "Bỏ"}</Button></div>; })}
    {themDuoc && !!conChon.length && <div className="space-y-2"><label htmlFor={idThem} className="text-sm font-medium">Thêm thành phần có sẵn</label>
      <select id={idThem} className="h-11 w-full rounded-md border border-input bg-background px-3 text-base" value="" onChange={(e) => { const c = conChon.find((x) => x.menu_component_id === Number(e.target.value)); if (c) setThem([...them, c]); }}>
        <option value="">Chọn thành phần</option>
        {conChon.map((c) => <option key={c.menu_component_id} value={c.menu_component_id} disabled={!c.station_codes.length}>{c.component_name}{!c.station_codes.length && ", chưa có trạm"}</option>)}</select></div>}
    {dangBan && <p className="rounded-xl bg-muted p-3">Quán đang bán. Lượt gọi sau khi lưu mới làm theo số mới, lượt đã gọi giữ số cũ.</p>}
  </>}</FormPhan>;
}

/** Trạm của một thành phần: tích là gắn, bỏ tích là gỡ. Chưa có trạm nào thì bếp không thấy việc. */
export function FormTram({ tp, xong, thoi }: { tp: ThanhPhan; xong: (chu: string) => void; thoi: () => void }) {
  const luu = useLuuTram(), dangBan = useDangGioBan();
  const [doi, setDoi] = useState<Partial<Record<MaTram, boolean>>>({});
  const cu = tp.station_codes as MaTram[];
  const attach = (Object.keys(doi) as MaTram[]).filter((t) => doi[t] && !cu.includes(t)), detach = cu.filter((t) => doi[t] === false);
  const chon = [...cu.filter((t) => !detach.includes(t)), ...attach];
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ menu_component_id: tp.menu_component_id, attach, detach, reason });
    if (!r.ok) return hongTu(r.failure);
    xong([attach.length && `Đã gắn ${tenCacTram(attach)} cho ${tp.component_name}.`, detach.length && `Đã gỡ ${tenCacTram(detach)} khỏi ${tp.component_name}.`].filter(Boolean).join(" "));
  }
  return <FormPhan ten={`Trạm làm ${tp.component_name}`} nut="Lưu trạm" cacO={["station_codes"]} gui={gui} thoi={thoi}
    xet={(): LoiO => !chon.length ? { station_codes: "Chọn ít nhất một trạm, không thì bếp không thấy việc." } : attach.length + detach.length ? {} : { chung: "Chưa đổi gì." }}>{(loi) => <>
    <p className="font-medium">{tp.component_name}</p>
    <ChonTram chon={chon} doi={(cac) => setDoi((d) => ({ ...d, ...Object.fromEntries([...chon, ...cac].filter((t) => chon.includes(t) !== cac.includes(t)).map((t) => [t, cac.includes(t)])) }))} loi={loi.station_codes} />
    <p className="text-sm text-muted-foreground">Món nào có {tp.component_name} cũng làm theo trạm này.</p>
    {dangBan && !!cu.length && <p className="rounded-xl bg-muted p-3">Quán đang bán. Lượt gọi sau khi lưu mới tới trạm mới, lượt đã gọi giữ trạm cũ.</p>}</>}</FormPhan>;
}

/** Nhóm lựa chọn của món: tích là gắn, bỏ tích là gỡ, một lần lưu. */
export function FormKhachChon({ mon, xong, thoi }: { mon: Mon; xong: (chu: string) => void; thoi: () => void }) {
  const nhom = useNhomGia();
  const luu = useLuuNhom(mon.menu_item_id);
  const [doi, setDoi] = useState<Record<number, boolean>>({});
  const cac = nhom.data?.option_groups ?? [];
  const co = (g: (typeof cac)[number]) => g.menu_item_ids.includes(mon.menu_item_id);
  const gan = cac.filter((g) => doi[g.option_group_id] === true && !co(g)), bo = cac.filter((g) => doi[g.option_group_id] === false && co(g));
  const ten = (ds: typeof cac) => ds.map((g) => g.name).join(", "), ma = (ds: typeof cac) => ds.map((g) => g.option_group_id);
  async function gui(reason: string): Promise<Hong | void> {
    const r = await luu.mutateAsync({ attach: ma(gan), detach: ma(bo), reason });
    if (!r.ok) { const h = hongTu(r.failure); return h.o === "attach" ? { o: "nhom", loi: "Có nhóm chỉ hiện sau khi khách chọn một lựa chọn ở nhóm khác. Gắn cả nhóm kia nữa." } : h; }
    xong([gan.length && `Đã gắn ${ten(gan)}.`, bo.length && `Đã gỡ ${ten(bo)}.`].filter(Boolean).join(" "));
  }
  return <FormPhan ten={`Khách chọn ${mon.item_name}`} nut="Lưu nhóm" cacO={["nhom"]} gui={gui} thoi={thoi}
    xet={(): LoiO => gan.length + bo.length ? {} : { nhom: "Chưa đổi gì. Tích để gắn nhóm, bỏ tích để gỡ." }}>{(loi) => <fieldset aria-describedby={loi.nhom ? "loi-nhom" : undefined}>
    <legend className="font-medium">Khách được chọn</legend>
    {cac.map((g) => <label key={g.option_group_id} className="flex min-h-11 items-center gap-3">
      <input type="checkbox" className="size-5 accent-brand" checked={doi[g.option_group_id] ?? co(g)} onChange={(e) => setDoi({ ...doi, [g.option_group_id]: e.target.checked })} /><span>{g.name}</span></label>)}
    {!!bo.length && <p className="mt-2 rounded-xl bg-muted p-3">Lượt gọi sau khi lưu không còn {ten(bo)}. Combo nào đặt phụ thu riêng cho nhóm này thì mức ấy thôi tính, gắn lại nhóm thì tính lại.</p>}
    {loi.nhom && <p id="loi-nhom" role="alert" className="text-sm text-destructive">{loi.nhom}</p>}
  </fieldset>}</FormPhan>;
}
