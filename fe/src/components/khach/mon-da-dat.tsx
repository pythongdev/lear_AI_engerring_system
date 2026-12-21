"use client";

import { Calculator, ChevronDown } from "lucide-react";
import { demDong, demGio, tomTatDem } from "@/components/shared/dem-thanh-phan";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { components } from "@/lib/api/schema";

type Don = components["schemas"]["CustomerOrder"];
type DongGia = components["schemas"]["PriceLine"];

const CANH = "Canh bánh cuốn";
const tenLuaChon = (d: DongGia) => d.options.map((o) => o.option_name);

// DKL-06: khối Món bạn đã đặt theo khuôn Xem lại của trang QR (QR-08, T-481). Không bọc `.khach-menu` để dùng lại CSS ấy:
// lớp gốc đó đặt lại các biến chung `--card`, `--muted`, `--accent` cho riêng màn menu, bọc vào sẽ đổi màu cả trang tài khoản.
// Số bánh · trứng · giò đếm bằng demGio (cách đọc 5, đếm số cái, không tính tiền); mọi số tiền là số backend trả.
function MucDem({ lines }: { lines: DongGia[] }) {
  const dem = demGio(lines);
  return <details data-component="DemThanhPhan" className="group rounded-xl border-[1.5px] border-brand/45 bg-brand-soft">
    <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 px-3 py-2 [&::-webkit-details-marker]:hidden">
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-brand-foreground"><Calculator size={20} /></span>
      <span className="grid min-w-0 flex-1 leading-snug"><b className="text-base text-brand-soft-foreground">Xem tổng số bánh, giò, trứng</b>
        <small className="text-[13px] tabular-nums">{dem.banh} bánh cuốn · {dem.trung} trứng · {dem.gio} giò</small></span>
      <ChevronDown aria-hidden="true" size={20} className="shrink-0 text-brand-soft-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
    </summary>
    <div className="grid gap-2 px-3 pb-3 text-xs">
      <ul className="grid grid-cols-3 gap-2">{([[dem.banh, "Bánh cuốn"], [dem.trung, "Trứng"], [dem.gio, "Giò"]] as const).map(([n, t]) =>
        <li key={t} aria-label={`${t}: ${n}`} className="grid justify-items-center rounded-[10px] bg-card px-1 py-2"><b className="text-xl tabular-nums">{n}</b><small className="text-muted-foreground">{t}</small></li>)}</ul>
      {dem.trung > 0 && <p>Trứng: {Object.entries(dem.trungTheoLoai).map(([loai, n]) => `${n} ${loai}`).join(" · ")}</p>}
      {dem.canh > 0 && <p>Canh: {dem.canh} bát</p>}
      <ul>{lines.map((l, i) => <li key={i} aria-label={`Quy đổi dòng ${i + 1}`} className="flex justify-between gap-2 border-t border-dashed border-border py-1">
        <span>{l.item_name} ×{l.quantity}</span><span>{tomTatDem(demDong(l))}</span></li>)}</ul>
    </div>
  </details>;
}

function DongMon({ ten, phu, gia, soLuong, phan }: { ten: string; phu?: string; gia: number; soLuong?: number; phan?: DongGia[] }) {
  return <div data-component="DongMonDaDat" className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-border py-3 first:border-t-0">
    <div className="min-w-0">
      <h3 className="text-[15px] font-semibold">{ten}</h3>
      {phu && <p className="text-[13px] text-muted-foreground">{phu}</p>}
      {phan && phan.length > 0 && <ul aria-label={`Phần trong ${ten}`} className="mt-0.5 text-[13px] text-muted-foreground">
        {phan.map((p, k) => <li key={k} className="before:content-['↳_']">{p.quantity} {p.item_name}{p.options.length ? ` · ${tenLuaChon(p).join(", ")}` : ""}</li>)}</ul>}
    </div>
    <b className="tabular-nums">{tien(gia)}</b>
    {soLuong !== undefined && <p className="col-span-2"><span className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-sm text-muted-foreground"><span>Số lượng</span><b className="text-[15px] text-foreground tabular-nums">{soLuong}</b></span></p>}
  </div>;
}

export function MonDaDat({ d }: { d: Don }) {
  const mon = d.lines.filter((l) => l.item_name !== CANH);
  const canh = d.lines.filter((l) => l.item_name === CANH);
  // Canh gộp một dòng chỉ khi mọi dòng canh backend tính 0đ (canh miễn phí, shop-facts §4.5); có dòng canh tính tiền thì
  // giữ từng dòng để không phải cộng tiền ở FE.
  const gopCanh = canh.length > 0 && canh.every((l) => l.line_total_vnd === 0);
  const dongLe = gopCanh ? mon : d.lines;
  return <section data-component="MonDaDat" aria-labelledby="mon-da-dat-h" className="space-y-3 rounded-2xl border border-border bg-card p-4">
    <h2 id="mon-da-dat-h" className="text-lg font-semibold">Món bạn đã đặt</h2>
    <MucDem lines={d.lines} />
    <div>
      {dongLe.map((l, i) => <DongMon key={i} ten={l.item_name} phu={tenLuaChon(l).join(" · ") || undefined} gia={l.line_total_vnd} soLuong={l.quantity} phan={l.portions} />)}
      {gopCanh && <DongMon ten={CANH} phu={canh.map((l) => `${l.quantity} ${(tenLuaChon(l)[0] ?? "có rau").toLowerCase()}`).join(" · ")} gia={0} />}
    </div>
    <p className="flex items-baseline justify-between border-t-2 border-foreground pt-3 text-base font-bold"><span>Tổng</span><b className="tabular-nums">{tien(d.total_vnd)}</b></p>
    <p className="text-[13px] text-muted-foreground">Tổng do quán tính khi nhận đơn.</p>
  </section>;
}
