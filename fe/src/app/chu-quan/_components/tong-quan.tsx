"use client";
// Trang Tổng quan của chủ quán (P4A-02, shop-facts §8.6). Mọi số là số backend trả — frontend chỉ định dạng, không
// cộng trừ (ADR-086); tiền tạm tính không bao giờ bày như doanh thu đã đối soát; mục unavailable nói đúng lý do.
// T-408 (chủ repo 2026-12-07): vùng Cần chú ý đầu trang; khối có cờ backend được nhấn bằng token destructive kèm nhãn chữ.

import { useQueryClient } from "@tanstack/react-query";
import { Suspense, useId, useRef, useState, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { components } from "@/lib/api/schema";

import { CanChuY, khoiLucNay, lyDoChuaCo } from "./can-chu-y";
import { useTongQuan } from "./du-lieu-tong-quan";
import { FormToiThieu } from "./form-toi-thieu";
import { leChu, theSatMep, voTrang } from "./khung-trang";
import { TongKetKy } from "./tong-ket-ky";

// Múi giờ quán: master_plan/shop-facts.md §1.
const MUI_GIO_QUAN = "Asia/Ho_Chi_Minh";
const gio = new Intl.DateTimeFormat("vi-VN", { timeZone: MUI_GIO_QUAN, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
const tien = new Intl.NumberFormat("vi-VN");
function dinhDangGio(moc: string) { return gio.format(new Date(moc)); }
function ngayBan(ngay: string) { return ngay.split("-").reverse().join("/"); }

function Muc({ ten, id, canChuY = false, children }: { ten: string; id?: string; canChuY?: boolean; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={id} aria-labelledby={tieuDe} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <Card className={`h-full ${theSatMep} ${canChuY ? "ring-destructive/40 bg-destructive/5 max-sm:border-destructive/40" : ""}`}>
      <CardHeader><CardTitle className="flex flex-wrap items-center gap-2">
        <h2 id={tieuDe} className="text-sm font-medium text-muted-foreground">{ten}</h2>
        {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}
      </CardTitle></CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
    </Card>
  </section>;
}

function So({ children }: { children: ReactNode }) {
  return <p className="min-w-0 text-xl font-semibold tabular-nums tracking-tight">{children}</p>;
}

function TheSo({
  ten, id, canChuY = false, nhanManh = false, children,
}: { ten: string; id?: string; canChuY?: boolean; nhanManh?: boolean; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={id} aria-labelledby={tieuDe} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <Card className={`flex h-full min-w-0 flex-col ${theSatMep} ${nhanManh
      ? "border-brand bg-brand text-brand-foreground"
      : canChuY ? "ring-destructive/40 bg-destructive/5 max-sm:border-destructive/40" : ""}`}>
      <CardHeader className="space-y-0 px-3 pb-1 pt-3"><CardTitle className="flex flex-wrap items-center gap-2">
        <h2 id={tieuDe} className={`text-sm font-medium ${nhanManh ? "text-brand-foreground" : "text-muted-foreground"}`}>{ten}</h2>
        {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}
      </CardTitle></CardHeader>
      <CardContent className="flex min-w-0 flex-1 flex-col gap-2 px-3 pb-3 pt-0">{children}</CardContent>
    </Card>
  </section>;
}

function ChuaCo({ muc }: { muc: components["schemas"]["OverviewUnavailable"] }) {
  return <p className="font-medium text-destructive">{lyDoChuaCo[muc.reason]}</p>;
}

function CacPhan({ data }: { data: components["schemas"]["OverviewPortions"] }) {
  return <>
    <p className="text-sm text-muted-foreground">Mốc nguồn: {dinhDangGio(data.read_at)}</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {([ ["in_store", "Tại quán"], ["online", "Giao hàng online"] ] as const).map(([nhom, ten]) => (
        <div role="group" aria-label={ten} key={nhom}>
          <h3 className="mb-1 text-sm font-medium">{ten}</h3>
          <ul className="space-y-1 text-sm">{data.rows.filter((row) => row.group === nhom).map((row, index) => (
            <li key={index} className={row.quantity > 0 ? "" : "text-muted-foreground"}>{row.component_name} × {row.quantity}</li>
          ))}</ul>
        </div>
      ))}
    </div>
  </>;
}

export function TrangTongQuan() {
  return <div className={`${voTrang} max-w-6xl space-y-6`}>
    <DauTrang />
    <Suspense fallback={<p role="status">Đang đọc…</p>}><CanChuY /></Suspense>
    <LucNay />
    <TongKetKy />
  </div>;
}

function DauTrang() {
  const query = useTongQuan();
  const queryClient = useQueryClient();
  const [dangDocLai, setDangDocLai] = useState(false);
  const khoaDocLai = useRef(false);
  const dangDoc = dangDocLai || query.isFetching;

  async function docLai() {
    if (khoaDocLai.current) return;
    khoaDocLai.current = true;
    setDangDocLai(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["owner-overview"], exact: true }),
        queryClient.invalidateQueries({ queryKey: ["owner-period-summary"] }),
      ]);
    } finally {
      khoaDocLai.current = false;
      setDangDocLai(false);
    }
  }

  return <header className={`flex items-center justify-between gap-4 ${leChu}`}>
    <div className="min-w-0">
      <h1 className="text-2xl font-semibold">Tổng quan</h1>
      {query.data && <p className="text-sm text-muted-foreground">
        Đọc lúc {dinhDangGio(query.data.read_at)} · {ngayBan(query.data.sale_date)} · giờ Việt Nam
      </p>}
    </div>
    <Button type="button" variant="outline" size="icon" className="min-h-11 min-w-11 shrink-0"
      aria-label="Đọc lại số liệu" aria-busy={dangDoc} disabled={dangDoc} onClick={docLai}>
      <RefreshCw className={`h-4 w-4 ${dangDocLai ? "animate-spin" : ""}`} aria-hidden="true" />
    </Button>
  </header>;
}

function LucNay() {
  const id = useId();
  const query = useTongQuan();
  const data = query.data;
  const thieuNguoi = data?.shortages.workers;
  const kiemTra = data?.shortages.supplies.items.filter((thu) => thu.check_reminder) ?? [];
  const conLai = data?.shortages.supplies.items.filter((thu) => !thu.check_reminder) ?? [];
  const conThieuGi = !!data && (kiemTra.length > 0 || data.shortages.menu_items.items.length > 0
    || thieuNguoi?.status === "unavailable" || (thieuNguoi?.status === "available" && thieuNguoi.short));
  return <section aria-labelledby={id} className="space-y-4">
    <div className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 ${leChu}`}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h2 id={id} className="text-xl font-semibold">Lúc này</h2>
        <span className="text-sm text-muted-foreground">không cộng vào kỳ</span>
      </div>
    </div>
    {query.isPending && <p role="status" className={leChu}>Đang đọc tổng quan…</p>}
    {query.isError && <Alert role="alert"><AlertDescription>
      {data ? `Không đọc được bản mới. Đang hiện bản đọc lúc ${dinhDangGio(data.read_at)} của ngày bán ${ngayBan(data.sale_date)}.` : "Không đọc được tổng quan."}
    </AlertDescription></Alert>}
    {data && <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <TheSo ten={data.serving_guests.name} nhanManh>
          <So>{data.serving_guests.quantity} bàn</So>
        </TheSo>
        <TheSo ten={data.provisional_sales.name}>
          <So>{tien.format(data.provisional_sales.amount_vnd)} đ</So>
          <p className="text-sm text-muted-foreground">Chưa đối soát</p>
        </TheSo>
        <TheSo ten={data.sales_progress.name} id={khoiLucNay.tienDo} canChuY={data.sales_progress.status === "unavailable"}>
          {data.sales_progress.status === "available"
            ? <>
              <So>{data.sales_progress.served_banh} / {data.sales_progress.minimum_banh} bánh</So>
              {data.sales_progress.minimum_banh > 0 && <div role="img"
                aria-label={`Đã bán ${data.sales_progress.served_banh} / ${data.sales_progress.minimum_banh} bánh`}
                className="mt-auto h-1.5 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-brand" style={{
                  width: `${Math.min(100, Math.max(0,
                    data.sales_progress.served_banh / data.sales_progress.minimum_banh * 100))}%`,
                }} />
              </div>}
            </>
            : <ChuaCo muc={data.sales_progress} />}
        </TheSo>
        <TheSo ten={data.workers_present.name} id={khoiLucNay.nguoiDangLam} canChuY={data.workers_present.status === "unavailable"}>
          {data.workers_present.status === "available"
            ? <>
              <So>{data.workers_present.worker_count} người</So>
              {data.shortages.workers.status === "available" && data.shortages.workers.short
                && <Badge variant="destructive" className="w-fit text-sm">Thiếu {data.shortages.workers.missing_workers} người</Badge>}
            </>
            : <ChuaCo muc={data.workers_present} />}
        </TheSo>
      </div>
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Muc ten="Đã ra"><CacPhan data={data.served_portions} /></Muc>
        <Muc ten="Còn thiếu" id={khoiLucNay.conThieu} canChuY={data.missing_portions.rows.some((row) => row.quantity > 0)}>
          <CacPhan data={data.missing_portions} />
        </Muc>
      </div>
      <Muc ten="Còn thiếu gì" id={khoiLucNay.conThieuGi} canChuY={conThieuGi}>
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <h3 className="mb-2 font-medium">Nguyên liệu</h3>
            {kiemTra.length > 0 && <ul aria-label="Nên kiểm tra" className="mb-3 space-y-2">{kiemTra.map((item) => <li key={item.supply_item_id}
              className="rounded-md border-l-4 border-destructive bg-background px-3 py-2">
              <p className="font-medium">{item.name}</p>
              <p className="text-sm">Còn {item.balance} {item.purchase_unit}</p>
              <p className="text-sm font-medium text-destructive">Nên kiểm tra</p>
            </li>)}</ul>}
            {conLai.length > 0 && <details>
              <summary className="min-h-11 cursor-pointer py-2 text-sm">{kiemTra.length > 0 ? `Các thứ khác (${conLai.length})` : `Xem nguyên liệu (${conLai.length})`}</summary>
              <ul className="mt-2 space-y-1 text-sm">{conLai.map((item) => <li key={item.supply_item_id}>
                {item.name} · Còn {item.balance} {item.purchase_unit}
              </li>)}</ul>
            </details>}
          </div>
          <div>
            <h3 className="mb-2 font-medium">{data.shortages.workers.name}</h3>
            {data.shortages.workers.status === "unavailable" ? <ChuaCo muc={data.shortages.workers} />
              : data.shortages.workers.short
                ? <p className="font-medium text-destructive">Thiếu {data.shortages.workers.missing_workers} người</p>
                : <p>Không thiếu người</p>}
          </div>
          <div>
            <h3 className="mb-2 font-medium">Món</h3>
            {data.shortages.menu_items.items.length === 0 ? <p className="text-muted-foreground">Không món nào thiếu</p>
              : <ul className="space-y-1">{data.shortages.menu_items.items.map((item, index) => <li key={index}>
                {item.name}: khách đặt {item.ordered}, đã ra {item.served}
              </li>)}</ul>}
          </div>
        </div>
      </Muc>
      <section id={khoiLucNay.toiThieu} aria-label="Nhập số tối thiểu" className="scroll-mt-4"><Card className={theSatMep}><CardContent>
        <FormToiThieu key={data.sale_date} data={data} />
      </CardContent></Card></section>
    </>}
  </section>;
}
