"use client";
import type { components } from "@/lib/api/schema";
import { useBanLai, useNgungBan, type Mon } from "./du-lieu-san-pham";
import { FormPhan, hongTu, type Hong } from "./form-phan";

type Combo = components["schemas"]["MenuCombo"];
/** Combo đang hiện có món này, chia theo việc còn món **khác** đang ngừng hay không. Khách chỉ thấy combo khi mọi món đều đang bán. */
export function comboTheoMon(mon: Mon, combos: Combo[]) {
  const co = combos.filter((c) => c.hidden_at === null && c.items.some((i) => i.menu_item_id === mon.menu_item_id))
    .map((c) => ({ id: c.menu_combo_id, ten: c.name, vuong: c.items.filter((i) => i.discontinued && i.menu_item_id !== mon.menu_item_id).map((i) => i.item_name) }));
  return { theo: co.filter((c) => c.vuong.length === 0), vuong: co.filter((c) => c.vuong.length > 0) };
}

/** Ngừng bán hay bán lại: nêu tên combo nghỉ theo, trở lại, và combo nào chưa trở lại vì còn món khác, rồi mới hỏi lý do. */
export function FormBanNgung({ mon, combos, xong, thoi }: { mon: Mon; combos?: Combo[]; xong: (chu: string) => void; thoi: () => void }) {
  const ngung = useNgungBan(mon.menu_item_id), lai = useBanLai(mon.menu_item_id);
  const viec = mon.discontinued ? "Bán lại" : "Ngừng bán";
  async function gui(reason: string): Promise<Hong | void> {
    const r = await (mon.discontinued ? lai : ngung).mutateAsync({ reason });
    if (!r.ok) return hongTu(r.failure);
    xong(mon.discontinued ? `Đã bán lại ${mon.item_name}.` : `Đã ngừng bán ${mon.item_name}.`);
  }
  const c = combos && comboTheoMon(mon, combos);
  return <FormPhan ten={`${viec} ${mon.item_name}`} nut={viec} nhanLyDo={`Lý do ${viec.toLowerCase()}`} chiBamNut={!mon.discontinued} gui={gui} thoi={thoi}>{() => <div className="space-y-2">
    {!c ? <p>Chưa đọc được combo, nên chưa biết combo nào {mon.discontinued ? "trở lại" : "nghỉ"} theo.</p>
      : c.theo.length === 0 ? <p>{mon.discontinued ? "Không có combo nào trở lại theo." : "Không có combo nào nghỉ theo."}</p>
      : <><p className="font-medium">{c.theo.length} combo {mon.discontinued ? "trở lại menu khách" : "nghỉ theo, khách không thấy nữa"}:</p>
        <ul className="list-disc pl-5">{c.theo.map((x) => <li key={x.id}>{x.ten}</li>)}</ul></>}
    {mon.discontinued && !!c?.vuong.length && <><p className="font-medium">Chưa trở lại vì còn món khác đang ngừng:</p>
      <ul className="list-disc pl-5">{c.vuong.map((x) => <li key={x.id}>{x.ten}, còn {x.vuong.join(", ")}</li>)}</ul></>}
    {!mon.discontinued && <p className="text-muted-foreground">Lượt khách đã gọi vẫn làm bình thường.</p>}
  </div>}</FormPhan>;
}
