"use client";
// TQ3-04 (ADR-175): khối *Thời tiết* của Quản lý hôm nay — hôm nay chỉ đọc, ngày mai chạm mở ngăn ghi. Form, hook và luật gửi là của
// ThoiTietNgayMai (thoi-tiet.tsx, QLN-12), không có bản hai.

import { Cloud, CloudRain, Droplets, Snowflake, Sun, Wind, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { NganDay } from "@/components/shared/ngan-day";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import { Button } from "@/components/ui/button";

import { loiDocHomNay, tenThoiTiet, tenThu, useThoiTiet, type MaThoiTiet } from "./du-lieu-hom-nay";
import { useTongQuan } from "./du-lieu-tong-quan";
import { KhoiNgay, leTrong, LoiNguon, ngayDu, TheKhoi } from "./khoi-ngay";
import { ThoiTietNgayMai } from "./thoi-tiet";

const hinh: Record<MaThoiTiet, LucideIcon> = { nang: Sun, mua: CloudRain, ret: Snowflake, nom: Droplets, gio_to: Wind };

function chuTroi(q: ReturnType<typeof useThoiTiet>): string {
  const w = q.data?.weather_day;
  return !q.data ? (q.isError ? "Chưa đọc được" : "Đang đọc…") : !w ? "Chưa ghi"
    : w.codes.length === 0 ? "Không tick ô nào" : w.codes.map((m) => tenThoiTiet[m]).join(", ");
}
const noiTroi = (ten: string, q: ReturnType<typeof useThoiTiet>) => `${ten}: ${chuTroi(q).toLowerCase()}`;

function O({ ten, q, moi }: { ten: string; q: ReturnType<typeof useThoiTiet>; moi?: string }) {
  const w = q.data?.weather_day;
  const Icon = w && w.codes.length > 0 ? hinh[w.codes[0]] : Cloud;
  const chu = chuTroi(q);
  return <>
    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted"><Icon className="size-5" /></span>
    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
      <span className="block text-sm text-muted-foreground">{ten}</span>
      <span className="block font-semibold">{chu}</span>
      {w?.note && <span className="block text-sm text-muted-foreground">{w.note}</span>}
      {moi && <span className="block text-sm font-semibold text-brand">{w ? "Chạm để sửa" : moi}</span>}
    </span>
  </>;
}

export function ThoiTietNgay() {
  const tongQuan = useTongQuan();
  const ngay = tongQuan.data?.sale_date;
  const mai = ngay ? congNgay(ngay, 1) : undefined;
  const qNay = useThoiTiet(ngay);
  const qMai = useThoiTiet(mai);
  const [mo, setMo] = useState(false);
  const loi = qNay.isError ? qNay : qMai.isError ? qMai : null;
  return <KhoiNgay id="thoi-tiet" ma="ThoiTiet" ten="Thời tiết" tom={noiTroi("Hôm nay", qNay) + " · " + noiTroi("ngày mai", qMai)}>
    <div className="space-y-3">
      {!ngay && (tongQuan.isError ? <LoiNguon>Chưa đọc được ngày bán, nên chưa đọc được thời tiết.</LoiNguon>
        : <p role="status" className={leTrong}>Đang đọc thời tiết…</p>)}
      {loi && <LoiNguon>Không đọc được thời tiết{loi.data ? " mới, đang hiện bản đọc trước" : ""}. {loiDocHomNay(loi.error)}</LoiNguon>}
      {ngay && <TheKhoi className="grid grid-cols-2 divide-x divide-y-0">
        <div role="group" aria-label="Thời tiết hôm nay" className="flex min-w-0 items-start gap-3 p-3"><O ten="Hôm nay" q={qNay} /></div>
        <Button type="button" variant="ghost" aria-haspopup="dialog" onClick={() => setMo(true)}
          className="h-auto min-h-14 min-w-0 items-start justify-start gap-3 rounded-none p-3 text-left text-base font-normal whitespace-normal"><O ten="Ngày mai" q={qMai} moi="Ghi thời tiết" /></Button>
      </TheKhoi>}
    </div>
    {ngay && mai && <NganDay open={mo} onOpenChange={setMo} tieuDe="Thời tiết ngày mai" moTa={`${tenThu(mai)}, ${ngayDu(mai)}`}>
      <ThoiTietNgayMai ngayBan={ngay} />
    </NganDay>}
  </KhoiNgay>;
}
