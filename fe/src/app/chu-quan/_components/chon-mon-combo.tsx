"use client";
// Ô chọn món và số suất, dùng chung cho Lập combo và Sửa combo. Món đã ngừng bán không chọn được, nhưng đang có sẵn thì vẫn hiện.
import { Minus, Plus, X } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { Mon } from "./du-lieu-san-pham";

export type Suat = { id: number; ten: string; sl: number; ngung?: boolean };

export function ChonMonCombo({ suat, setSuat, mon, loi }: { suat: Suat[]; setSuat: (s: Suat[]) => void; mon: Mon[]; loi?: string }) {
  const id = useId();
  const conLai = mon.filter((m) => !m.discontinued && !suat.some((s) => s.id === m.menu_item_id));
  const doiSl = (i: number, sl: number) => setSuat(suat.map((s, k) => k === i ? { ...s, sl } : s));
  return <>
    {suat.length > 0 && <ul aria-label="Món trong combo" className="space-y-2">{suat.map((s, i) => <li key={s.id} className="flex flex-wrap items-center gap-2 rounded-xl bg-muted p-2">
      <b className="min-w-0 flex-1 basis-32 wrap-anywhere">{s.ten}{s.ngung && <span className="block text-sm font-medium text-destructive">đang ngừng bán</span>}</b>
      <span className="flex items-center">
        <Button type="button" variant="outline" className="size-11" aria-label={`Bớt ${s.ten}`} disabled={s.sl <= 1} onClick={() => doiSl(i, s.sl - 1)}><Minus aria-hidden="true" /></Button>
        <output aria-label={`Số suất ${s.ten}`} className="min-w-8 text-center font-semibold">{s.sl}</output>
        <Button type="button" variant="outline" className="size-11" aria-label={`Thêm ${s.ten}`} onClick={() => doiSl(i, s.sl + 1)}><Plus aria-hidden="true" /></Button>
        <Button type="button" variant="ghost" className="size-11" aria-label={`Bỏ ${s.ten}`} onClick={() => setSuat(suat.filter((_, k) => k !== i))}><X aria-hidden="true" /></Button>
      </span></li>)}</ul>}
    <Field data-invalid={!!loi}><FieldLabel htmlFor={id}>Thêm món vào combo</FieldLabel>
      <select id={id} className="h-11 w-full rounded-md border border-input bg-background px-3 text-base" value="" aria-invalid={!!loi} aria-describedby={loi ? `${id}-loi` : undefined} onChange={(e) => {
        const m = conLai.find((x) => String(x.menu_item_id) === e.target.value);
        if (m) setSuat([...suat, { id: m.menu_item_id, ten: m.item_name, sl: 1 }]);
      }}><option value="">{conLai.length ? "Chọn món" : "Đã chọn hết"}</option>
        {conLai.map((m) => <option key={m.menu_item_id} value={m.menu_item_id}>{m.item_name}</option>)}</select>{loi && <FieldError id={`${id}-loi`}>{loi}</FieldError>}</Field>
  </>;
}
