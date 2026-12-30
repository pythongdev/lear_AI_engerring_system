"use client";
import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type { components } from "@/lib/api/schema";
import { TEN_TRAM } from "./nhan-vien-tram";

export type MaTram = components["schemas"]["StationCode"];
export const CAC_TRAM = Object.keys(TEN_TRAM) as MaTram[];
export const tenCacTram = (cac: readonly string[]) => CAC_TRAM.filter((t) => cac.includes(t)).map((t) => TEN_TRAM[t]).join(", ");

/** Ô tích một hay nhiều trạm; thành phần không trạm thì bếp không thấy việc (ADR-190 điểm 2). */
export function ChonTram({ chon, doi, loi, disabled }: { chon: MaTram[]; doi: (cac: MaTram[]) => void; loi?: string; disabled?: boolean }) {
  const id = useId();
  return <fieldset disabled={disabled} aria-invalid={!!loi} aria-describedby={loi ? `${id}-loi` : undefined}>
    <legend className="text-sm font-medium">Trạm nào làm? Chọn một hoặc nhiều</legend>
    <div className="grid grid-cols-2 gap-x-3">{CAC_TRAM.map((t) => <label key={t} htmlFor={`${id}-${t}`} className="flex min-h-11 items-center gap-2 text-base">
      <Checkbox id={`${id}-${t}`} checked={chon.includes(t)} disabled={disabled}
        onCheckedChange={(v) => doi(CAC_TRAM.filter((x) => x === t ? v === true : chon.includes(x)))} />{TEN_TRAM[t]}
    </label>)}</div>
    {loi && <p id={`${id}-loi`} role="alert" className="text-sm text-destructive">{loi}</p>}
  </fieldset>;
}
