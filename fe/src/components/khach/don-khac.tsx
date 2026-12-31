"use client";

import Link from "next/link";
import { Bike, CalendarDays, ChevronRight, Hash, ShoppingBag } from "lucide-react";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { components } from "@/lib/api/schema";
import { NhanTrangThai, tenKenh } from "./the-luot";

type Don = components["schemas"]["CustomerOrder"];

// DKL-07: giờ Việt Nam kèm ngày đủ. Bản thiết kế viết *HH:MM · hôm nay* khi cùng ngày bán, nhưng cửa đọc đơn không trả ngày bán
// của backend và ngày bán không được suy từ đồng hồ máy (01-khung-fe.md §2) — nên luôn ghi ngày.
export const gioDat = (iso: string) => {
  const t = new Date(iso);
  const gio = t.toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false });
  const ngay = t.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });
  return `${gio} · ${ngay}`;
};

export function ThongTinDon({ d }: { d: Don }) {
  const giao = d.channel_code === "delivery";
  const hang: [typeof Hash, string, string][] = [[Hash, "Mã đơn", `#${d.sales_order_id}`], [giao ? Bike : ShoppingBag, "Cách nhận", tenKenh(d.channel_code)], [CalendarDays, "Đặt lúc", gioDat(d.created_at)]];
  return <section data-component="ThongTinDon" aria-label="Thông tin đơn" className="rounded-2xl border border-border bg-card px-4 py-1">
    <ul>{hang.map(([Icon, nhan, gt]) => <li key={nhan} className="flex min-h-11 items-center gap-3 border-t border-border py-2 text-sm first:border-t-0">
      <Icon aria-hidden="true" size={16} className="shrink-0 text-muted-foreground" /><span className="flex-1 text-muted-foreground">{nhan}</span><b className="tabular-nums">{gt}</b>
    </li>)}</ul>
  </section>;
}

// DKL-10: dòng phụ của danh sách theo bản thiết kế — *ngày giờ* (giờ Việt Nam).
const ngayGio = (iso: string) => { const [gio, ngay] = gioDat(iso).split(" · "); return `${ngay} ${gio}`; };
const tomTatMon = (d: Don) => d.lines.map((l) => `${l.quantity} × ${l.item_name}`).join(", ");

function DongDon({ d, chonDuoc, dangChon, chon }: { d: Don; chonDuoc: boolean; dangChon: boolean; chon: (id: number) => void }) {
  return <li><button type="button" onClick={() => chon(d.sales_order_id)} aria-label={`${chonDuoc ? "Theo dõi" : "Xem"} đơn #${d.sales_order_id}`} aria-pressed={chonDuoc ? dangChon : undefined}
    className={`flex min-h-[60px] w-full items-center gap-3 px-4 py-2 text-left active:bg-muted ${chonDuoc && dangChon ? "bg-brand-soft" : ""}`}>
    <span className="grid min-w-0 flex-1 text-[13px]">
      <b className="text-[15px]">Đơn #{d.sales_order_id}</b>
      <span className="truncate text-muted-foreground">{tenKenh(d.channel_code)} · {ngayGio(d.created_at)}</span>
      <span className="truncate text-muted-foreground">{tomTatMon(d)}</span>
    </span>
    <span className="grid shrink-0 justify-items-end gap-1"><strong className="tabular-nums">{tien(d.total_vnd)}</strong><NhanTrangThai st={d.status} ban={d.seated_table_label} /></span>
  </button></li>;
}

// DKL-07: *Đơn đang chờ · N* khi có ≥ 2 đơn chưa xong (dòng chọn được, aria-pressed); *Đơn trước* là mọi đơn còn lại.
// Bấm một dòng *Đơn trước* cũng đưa đơn ấy lên khối theo dõi để xem — bản thiết kế không nói dòng ấy mở gì (Claude chọn).
export function DonKhac({ dangCho, truoc, theoDoi, chon, xemThem }: {
  dangCho: Don[]; truoc: Don[]; theoDoi?: number; chon: (id: number) => void;
  xemThem?: { co: boolean; dang: boolean; tai: () => void };
}) {
  return <>
    {dangCho.length > 1 && <section aria-label="Đơn đang chờ">
      <h2 className="mb-2 text-[13px] font-bold tracking-[.04em] text-muted-foreground uppercase">Đơn đang chờ · {dangCho.length}</h2>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">{dangCho.map((d) => <DongDon key={d.sales_order_id} d={d} chonDuoc dangChon={d.sales_order_id === theoDoi} chon={chon} />)}</ul>
    </section>}
    {(truoc.length > 0 || xemThem?.co) && <section id="don-truoc" aria-label="Đơn trước">
      <h2 className="mb-2 text-[13px] font-bold tracking-[.04em] text-muted-foreground uppercase">Đơn trước</h2>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">{truoc.map((d) => <DongDon key={d.sales_order_id} d={d} chonDuoc={false} dangChon={false} chon={chon} />)}</ul>
      {xemThem?.co && <button type="button" disabled={xemThem.dang} onClick={xemThem.tai} className="mt-1 flex min-h-12 w-full items-center justify-center gap-1 text-sm font-semibold text-brand-soft-foreground disabled:opacity-60">
        {xemThem.dang ? "Đang tải…" : "Xem tất cả đơn đã đặt"}<ChevronRight aria-hidden="true" size={16} />
      </button>}
    </section>}
  </>;
}

export function ChanDon({ coDonTruoc }: { coDonTruoc: boolean }) {
  return <div className="grid grid-cols-2 gap-2">
    <Link href="/dat-mon" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-3 font-semibold text-brand-foreground">Đặt thêm món</Link>
    <button type="button" disabled={!coDonTruoc} onClick={() => document.getElementById("don-truoc")?.scrollIntoView?.({ behavior: "smooth", block: "start" })}
      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-3 font-semibold disabled:opacity-60">Đơn đã đặt</button>
  </div>;
}
