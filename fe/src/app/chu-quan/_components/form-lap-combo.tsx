"use client";
// Lập combo ba bước: Món, Giá, Phụ thu (SMN-04, ADR-190 điểm 5). Combo và mức phụ thu lưu một lần, nên không có lúc nào combo bán với phụ thu
// 0đ mà chủ quán không biết. Giá mua rời và mức gợi ý đều là số backend tính; màn không cộng, không nhân, không trừ.

import { useId, useRef, useState, type FormEvent } from "react";
import { Minus, Plus, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NganDay } from "@/components/shared/ngan-day";
import { loiMenu, oLoiMenu, useGiaMuaRoi, useLapCombo, type GoiYMuc } from "./du-lieu-danh-muc-combo";
import { tienGia } from "./du-lieu-menu-gia";
import type { Mon } from "./du-lieu-san-pham";
import { vienRo } from "./khung-trang";
import { ThanhBuoc } from "./thanh-buoc";

type Suat = { id: number; ten: string; sl: number };
type MucGoiY = GoiYMuc["items"][number]["surcharges"][number];
type Loi = Record<string, string>;
const laTien = (s: string) => /^\d+$/.test(s) && Number.isSafeInteger(Number(s));

export function FormLapCombo({ mon, goiY: nguon, bao, dong }: {
  mon: Mon[]; goiY: { data?: GoiYMuc; luc: number; loi: boolean; docLai: () => void }; bao: (message: string) => void; dong: () => void;
}) {
  const id = useId();
  // Mức điền sẵn là tiền sẽ ghi: chỉ nhận bản đọc xong sau lúc mở form, và lần đọc cuối không hỏng. Bản cũ trong bộ đệm có thể
  // thiếu món vừa thêm, khi ấy combo ra đời với phụ thu 0đ.
  const [moLuc] = useState(() => Date.now());
  const goiY = { ...nguon, data: !nguon.loi && nguon.luc >= moLuc ? nguon.data : undefined };
  const luu = useLapCombo();
  const chot = useRef(false);
  const [buoc, setBuoc] = useState(0);
  const [name, setName] = useState("");
  const [gia, setGia] = useState("");
  const [suat, setSuat] = useState<Suat[]>([]);
  // Chỉ giữ ô chủ quán đã gõ; ô chưa gõ theo mức gợi ý backend trả.
  const [muc, setMuc] = useState<Record<string, string>>({});
  const [loi, setLoi] = useState<Loi>({});
  const [thongBao, setThongBao] = useState<string | null>(null);
  const muaRoi = useGiaMuaRoi(suat.map((s) => ({ menu_item_id: s.id, quantity: s.sl })), buoc === 1);

  const conLai = mon.filter((m) => !suat.some((s) => s.id === m.menu_item_id));
  const cacO = suat.flatMap((s) => (goiY.data?.items.find((x) => x.menu_item_id === s.id)?.surcharges ?? [])
    .map((o) => ({ s, o, key: `muc-${s.id}-${o.menu_option_id}` })));
  const giaTri = (key: string, o: MucGoiY) => muc[key] ?? String(o.surcharge_vnd);

  function xet(b: number) {
    const l: Loi = {};
    if (b === 0) {
      if (!name.trim()) l.name = "Combo phải có tên.";
      if (suat.length === 0) l.items = "Chọn ít nhất một món.";
    } else if (b === 1) {
      if (!laTien(gia) || Number(gia) < 1) l.price_vnd = "Ghi giá combo bằng số, từ 1đ trở lên.";
    } else cacO.forEach(({ key, o }) => { if (giaTri(key, o) !== "" && !laTien(giaTri(key, o))) l[key] = "Ghi số đồng, từ 0 trở lên."; });
    setLoi(l);
    return Object.keys(l).length === 0;
  }
  async function gui() {
    if (chot.current || !goiY.data) return;
    chot.current = true;
    setThongBao(null);
    const gom = cacO.filter(({ key, o }) => giaTri(key, o) !== "");
    try {
      const r = await luu.mutateAsync({ name: name.trim(), price_vnd: Number(gia),
        items: suat.map((s) => ({ menu_item_id: s.id, quantity: s.sl })),
        surcharges: gom.map(({ s, o, key }) => ({ menu_item_id: s.id, menu_option_id: o.menu_option_id, surcharge_vnd: Number(giaTri(key, o)) })) });
      if (r.ok) { bao(`Đã lập combo ${r.data.name}${gom.some(({ key, o }) => Number(giaTri(key, o)) > 0) ? ", kèm phụ thu" : ", không cộng phụ thu"}. Khách gọi được ngay.`); dong(); return; }
      const message = loiMenu(r.failure);
      const [cho, so] = (oLoiMenu(r.failure) ?? "").split(".");
      const s = suat[Number(so)], g = gom[Number(so)];
      if (cho === "name") { setLoi({ name: message }); setBuoc(0); }
      else if (cho === "items") { setLoi({ items: s ? `${s.ten}: ${message}` : message }); setBuoc(0); }
      else if (cho === "price_vnd") { setLoi({ price_vnd: message }); setBuoc(1); }
      else if (cho === "surcharges" && g) setLoi({ [g.key]: message });
      else setThongBao(message);
    } finally { chot.current = false; }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!xet(buoc)) return;
    if (buoc < 2) { setThongBao(null); setBuoc(buoc + 1); } else void gui();
  }
  const doiSl = (i: number, sl: number) => setSuat(suat.map((s, k) => k === i ? { ...s, sl } : s));
  const moTa = (key: string) => loi[key] ? { "aria-invalid": true, "aria-describedby": `${id}-${key}-loi` } : {};
  const chuLoi = (key: string) => loi[key] && <FieldError id={`${id}-${key}-loi`}>{loi[key]}</FieldError>;
  const chan = <><Button variant="outline" disabled={luu.isPending} onClick={() => { setLoi({}); if (buoc === 0) dong(); else setBuoc(buoc - 1); }}>{buoc === 0 ? "Thôi" : "Quay lại"}</Button>
    <Button type="submit" form={`${id}-form`} disabled={luu.isPending || (buoc === 2 && !goiY.data)}>{buoc < 2 ? "Tiếp" : luu.isPending ? "Đang lưu…" : "Lưu combo"}</Button></>;

  return <NganDay open onOpenChange={(v) => { if (!v) dong(); }} tieuDe="Lập combo" chan={chan} className={vienRo}>
    <form id={`${id}-form`} aria-label="Lập combo" onSubmit={submit} noValidate className="space-y-4 text-base">
      <ThanhBuoc buoc={buoc} ten={["Món", "Giá", "Phụ thu"]} />
      {buoc === 0 && <>
        <Field data-invalid={!!loi.name}><FieldLabel htmlFor={`${id}-ten`}>Tên combo</FieldLabel>
          <Input id={`${id}-ten`} className="h-11 text-base md:text-base" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} {...moTa("name")} />{chuLoi("name")}</Field>
        {suat.length > 0 && <ul aria-label="Món trong combo" className="space-y-2">{suat.map((s, i) => <li key={s.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-muted p-2">
          <b className="min-w-0 flex-1 basis-32 wrap-anywhere">{s.ten}</b>
          <span className="flex items-center">
            <Button type="button" variant="outline" className="size-11" aria-label={`Bớt ${s.ten}`} disabled={s.sl <= 1} onClick={() => doiSl(i, s.sl - 1)}><Minus aria-hidden="true" /></Button>
            <output aria-label={`Số suất ${s.ten}`} className="min-w-8 text-center font-semibold">{s.sl}</output>
            <Button type="button" variant="outline" className="size-11" aria-label={`Thêm ${s.ten}`} onClick={() => doiSl(i, s.sl + 1)}><Plus aria-hidden="true" /></Button>
            <Button type="button" variant="ghost" className="size-11" aria-label={`Bỏ ${s.ten}`} onClick={() => setSuat(suat.filter((_, k) => k !== i))}><X aria-hidden="true" /></Button>
          </span></li>)}</ul>}
        <Field data-invalid={!!loi.items}><FieldLabel htmlFor={`${id}-mon`}>Thêm món vào combo</FieldLabel>
          <select id={`${id}-mon`} className="h-11 w-full rounded-md border border-input bg-background px-3 text-base" value="" {...moTa("items")} onChange={(e) => {
            const m = conLai.find((x) => String(x.menu_item_id) === e.target.value);
            if (m) { setSuat([...suat, { id: m.menu_item_id, ten: m.item_name, sl: 1 }]); setLoi({}); }
          }}><option value="">{conLai.length ? "Chọn món" : "Đã chọn hết"}</option>
            {conLai.map((m) => <option key={m.menu_item_id} value={m.menu_item_id}>{m.item_name}</option>)}</select>{chuLoi("items")}</Field>
      </>}
      {buoc === 1 && <>
        <p>{suat.map((s) => `${s.sl} ${s.ten}`).join(", ")}</p>
        <Field data-invalid={!!loi.price_vnd}><FieldLabel htmlFor={`${id}-gia`}>Giá combo, chưa cộng phụ thu (đồng)</FieldLabel>
          <Input id={`${id}-gia`} className="h-11 text-base md:text-base" inputMode="numeric" value={gia} onChange={(e) => setGia(e.target.value)} {...moTa("price_vnd")} />{chuLoi("price_vnd")}</Field>
        {muaRoi.data !== undefined && <p>Mua rời từng món: <b>{tienGia(muaRoi.data)}</b>, tính ở lựa chọn rẻ nhất của mỗi món.</p>}
      </>}
      {buoc === 2 && <>
        {!goiY.data ? goiY.loi
          ? <p role="alert" className="text-destructive">Chưa đọc được mức của món lẻ nên chưa lưu được combo. <Button type="button" variant="outline" className="min-h-11" onClick={goiY.docLai}>Đọc lại</Button></p>
          : <p role="status">Đang đọc mức của món lẻ…</p>
          : <p className="text-sm text-muted-foreground">{cacO.length ? "Đã điền sẵn theo mức của món lẻ, tính cho mỗi suất. Để trống hay ghi 0 là không cộng gì." : "Các món của combo này không có lựa chọn nào."}</p>}
        {suat.filter((s) => cacO.some((x) => x.s === s)).map((s) => <fieldset key={s.id} className="space-y-2 rounded-xl border p-3">
          <legend className="px-1 font-semibold">{s.ten} <span className="text-sm font-normal">{s.sl} suất</span></legend>
          {cacO.filter((x) => x.s === s).map(({ o, key }) => { const v = giaTri(key, o); return <div key={key}>
            <div className="flex items-center justify-between gap-3"><label htmlFor={`${id}-${key}`} className="min-w-0 wrap-anywhere">{o.option_name}
              <span className="block text-sm text-muted-foreground">{o.option_group_name}{(v === "" || Number(v) === 0) && ", đang cộng 0đ"}</span></label>
              <Input id={`${id}-${key}`} className="h-11 w-28 shrink-0 text-right text-base md:text-base" inputMode="numeric" value={v}
                aria-label={`${o.option_name} cho ${s.ten} (đồng)`} onChange={(e) => setMuc({ ...muc, [key]: e.target.value.trim() })} {...moTa(key)} /></div>
            {chuLoi(key)}</div>; })}
        </fieldset>)}
        <p className="text-sm text-muted-foreground">Lưu xong là khách gọi được combo ngay. Sau đó muốn đổi giá hay phụ thu thì phải chờ ngoài giờ bán.</p>
      </>}
      {thongBao && <Alert role="alert"><AlertDescription>{thongBao}</AlertDescription></Alert>}
    </form>
  </NganDay>;
}
