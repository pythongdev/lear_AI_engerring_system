"use client";
// Trang Tổng quan của chủ quán (P4A-02, shop-facts §8.6). Số nghiệp vụ do backend trả — frontend không tự tính tiền
// (ADR-086); quantity phần chỉ cộng để đếm hiển thị theo TQG-04; tiền tạm tính không bao giờ bày như doanh thu đã đối soát.
// Mục unavailable nói đúng lý do.
// T-408 (chủ repo 2026-12-07): vùng Cần chú ý đầu trang; khối có cờ backend được nhấn bằng token destructive kèm nhãn chữ.

import { useQueryClient } from "@tanstack/react-query";
import { Suspense, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, Check, ChevronDown, ChevronRight, Clock, PackageSearch, RefreshCw, Truck } from "lucide-react";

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

// T-510 (bản thử 2, chỗ đổi 2): số chính cỡ 30 px. Số tiền đủ đồng giữ 24 px dưới sm để không tràn thẻ nửa bề rộng (TQG-03).
function So({ tien = false, nhanManh = false, children }: { tien?: boolean; nhanManh?: boolean; children: ReactNode }) {
  return <p className={`min-w-0 font-bold tabular-nums tracking-tight [overflow-wrap:anywhere] ${tien ? "text-2xl sm:text-3xl" : "text-3xl"} ${nhanManh ? "text-brand" : ""}`}>{children}</p>;
}

function TheSo({
  ten, id, canChuY = false, nhanManh = false, children,
}: { ten: string; id?: string; canChuY?: boolean; nhanManh?: boolean; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={id} aria-labelledby={tieuDe} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    {/* T-510: thẻ số là ô bo góc trong lưới (cả ở 390 px, như bản thử 2); khách đang phục vụ nền --brand-soft, thẻ cần
        chú ý giữ nền thẻ — chỉ còn nhãn và chấm đỏ. */}
    <Card className={`flex h-full min-h-32 min-w-0 flex-col gap-1 py-4 ${nhanManh
      ? "bg-brand-soft text-brand-soft-foreground ring-0" : ""}`}>
      <CardHeader className="space-y-0 px-4"><CardTitle className="flex flex-col items-start gap-1">
        <h2 id={tieuDe} className={`text-sm font-normal ${nhanManh ? "text-brand-soft-foreground" : "text-muted-foreground"}`}>{ten}</h2>
        {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}
      </CardTitle></CardHeader>
      <CardContent className="flex min-w-0 flex-1 flex-col gap-1 px-4">{children}</CardContent>
    </Card>
  </section>;
}

function ChuaCo({ muc }: { muc: components["schemas"]["OverviewUnavailable"] }) {
  return <p className="mt-auto flex items-start gap-2 text-sm font-medium">
    <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-destructive" />{lyDoChuaCo[muc.reason]}
  </p>;
}

type Phan = components["schemas"]["OverviewPortion"];
type NguonPhan = components["schemas"]["OverviewPortions"];
type BieuTuongPhan = typeof Check;

function tongPhan(rows: Phan[]) {
  return rows.reduce((tong, row) => tong + row.quantity, 0);
}

function DanhSachPhan({ ten, rows }: { ten: string; rows: Phan[] }) {
  return <ul aria-label={ten} className="divide-y border-t">
    {rows.map((row, index) => <li key={index} className={`flex min-h-12 items-center px-4 py-3 text-sm ${row.quantity > 0 ? "" : "text-muted-foreground"}`}>
      {row.component_name} × {row.quantity}
    </li>)}
  </ul>;
}

function DanhSachPhanTaiQuan({
  ten, data, icon: BieuTuong, moSan = false, id, canChuY = false, nhom, cauTrong,
}: {
  ten: string;
  data: NguonPhan;
  icon: BieuTuongPhan;
  moSan?: boolean;
  id?: string;
  canChuY?: boolean;
  nhom: "in_store";
  cauTrong: string;
}) {
  const idTen = useId();
  const rows = data.rows.filter((row) => row.group === nhom);
  const soMon = tongPhan(rows);
  const trong = rows.length === 0 || soMon === 0;
  return <section id={id} aria-labelledby={idTen} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <details open={moSan} className="group min-w-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
        <BieuTuong aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
        <span id={idTen}>{ten}</span>
        {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}
        <span className="ml-auto whitespace-nowrap text-sm tabular-nums text-muted-foreground">{trong ? "trống" : `${soMon} món`}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div>
        <p className="px-4 py-2 text-xs text-muted-foreground">Mốc nguồn: {dinhDangGio(data.read_at)}</p>
        {trong && <p className="mx-4 mb-4 rounded-lg bg-muted p-3 text-sm text-muted-foreground">{cauTrong}</p>}
        {rows.length > 0 && <DanhSachPhan ten={ten} rows={rows} />}
      </div>
    </details>
  </section>;
}

function NhomPhanOnline({ ten, data }: { ten: string; data: NguonPhan }) {
  const rows = data.rows.filter((row) => row.group === "online");
  return <div role="group" aria-label={ten}>
    <h3 className="px-4 pt-3 text-sm font-medium">{ten}</h3>
    <p className="px-4 py-2 text-xs text-muted-foreground">Mốc nguồn: {dinhDangGio(data.read_at)}</p>
    <DanhSachPhan ten={ten} rows={rows} />
  </div>;
}

function DanhSachGiaoHang({
  daRa, conThieu, moSan, id, canChuY,
}: { daRa: NguonPhan; conThieu: NguonPhan; moSan: boolean; id?: string; canChuY: boolean }) {
  const idTen = useId();
  const rowsDaRa = daRa.rows.filter((row) => row.group === "online");
  const rowsConThieu = conThieu.rows.filter((row) => row.group === "online");
  const soMon = tongPhan([...rowsDaRa, ...rowsConThieu]);
  const trong = rowsDaRa.length + rowsConThieu.length === 0 || soMon === 0;
  return <section id={id} aria-labelledby={idTen} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <details open={moSan} className="group min-w-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
        <Truck aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
        <span id={idTen}>Giao hàng trực tuyến</span>
        {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}
        <span className="ml-auto whitespace-nowrap text-sm tabular-nums text-muted-foreground">{trong ? "trống" : `${soMon} món`}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t">
        {trong && <p className="m-4 rounded-lg bg-muted p-3 text-sm text-muted-foreground">Chưa có món nào giao hàng trực tuyến.</p>}
        {rowsDaRa.length + rowsConThieu.length > 0 && <>
          <NhomPhanOnline ten="Đã ra" data={daRa} />
          <NhomPhanOnline ten="Còn thiếu" data={conThieu} />
        </>}
      </div>
    </details>
  </section>;
}

function ConThieuGi({ id, canChuY, soKiemTra, children }: { id: string; canChuY: boolean; soKiemTra: number; children: ReactNode }) {
  const idTen = useId();
  return <section id={id} aria-labelledby={idTen} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <details open={canChuY} className={`group min-w-0 overflow-hidden rounded-xl border bg-card ${theSatMep}`}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
        <PackageSearch aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
        <span id={idTen}>Còn thiếu gì</span>
        {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}
        {soKiemTra > 0 && <span className="ml-auto whitespace-nowrap text-sm tabular-nums text-muted-foreground">{soKiemTra} cần kiểm tra</span>}
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 ${soKiemTra > 0 ? "" : "ml-auto"}`} />
      </summary>
      <div className="border-t">{children}</div>
    </details>
  </section>;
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

// T-507: lối vào trang Quản lý hôm nay (QLN-10), đầu phần Lúc này theo bản thiết kế — link tĩnh, không đọc dữ liệu.
function LoiVaoQuanLyNgay() {
  return <Link href="/chu-quan/hom-nay"
    className={`flex min-h-14 items-center gap-3 rounded-xl border bg-card px-4 py-3 text-card-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring ${theSatMep}`}>
    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><CalendarDays className="size-5" /></span>
    <span className="min-w-0 flex-1">
      <span className="block font-semibold">Quản lý hôm nay</span>
      <span className="block text-sm text-muted-foreground">Người làm · việc giao · nguyên liệu · cuối buổi</span>
    </span>
    <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
  </Link>;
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
  const thieuTaiQuan = data?.missing_portions.rows.some((row) => row.group === "in_store" && row.quantity > 0) ?? false;
  const thieuOnline = data?.missing_portions.rows.some((row) => row.group === "online" && row.quantity > 0) ?? false;
  const neoTaiQuan = thieuTaiQuan || !thieuOnline;
  return <section aria-labelledby={id} className="space-y-4">
    <div className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 ${leChu}`}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h2 id={id} className="text-xl font-semibold">Lúc này</h2>
        <span className="text-sm text-muted-foreground">không cộng vào kỳ</span>
      </div>
    </div>
    <LoiVaoQuanLyNgay />
    {query.isPending && <p role="status" className={leChu}>Đang đọc tổng quan…</p>}
    {query.isError && <Alert role="alert"><AlertDescription>
      {data ? `Không đọc được bản mới. Đang hiện bản đọc lúc ${dinhDangGio(data.read_at)} của ngày bán ${ngayBan(data.sale_date)}.` : "Không đọc được tổng quan."}
    </AlertDescription></Alert>}
    {data && <>
      <div className={`grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-3 ${leChu}`}>
        <TheSo ten={data.serving_guests.name} nhanManh>
          <So nhanManh>{data.serving_guests.quantity} bàn</So>
          <p className="mt-auto text-sm">tại quán</p>
        </TheSo>
        <TheSo ten={data.provisional_sales.name}>
          <So tien>{tien.format(data.provisional_sales.amount_vnd)} đ</So>
          <p className="mt-auto text-sm text-muted-foreground">Chưa đối soát</p>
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
      {/* T-510 (chỗ đổi 3): Đã ra · Còn thiếu · Giao hàng chung một thẻ, ngăn bằng đường kẻ; mỗi phần giữ id neo. */}
      <div className={`divide-y overflow-hidden rounded-xl border bg-card text-card-foreground ${theSatMep}`}>
        <DanhSachPhanTaiQuan ten="Đã ra · tại quán" data={data.served_portions} icon={Check} moSan nhom="in_store"
          cauTrong="Chưa có món nào đã ra tại quán." />
        <DanhSachPhanTaiQuan ten="Còn thiếu · tại quán" data={data.missing_portions} icon={Clock} moSan={thieuTaiQuan} nhom="in_store"
          id={neoTaiQuan ? khoiLucNay.conThieu : undefined} canChuY={thieuTaiQuan}
          cauTrong="Chưa có món nào còn thiếu tại quán." />
        <DanhSachGiaoHang daRa={data.served_portions} conThieu={data.missing_portions} moSan={thieuOnline}
          id={!neoTaiQuan ? khoiLucNay.conThieu : undefined} canChuY={thieuOnline} />
      </div>
      <ConThieuGi id={khoiLucNay.conThieuGi} canChuY={conThieuGi} soKiemTra={kiemTra.length}>
        <div className="grid lg:grid-cols-3 lg:divide-x">
          <div role="group" aria-labelledby={`${id}-nl`} className="min-w-0">
            <h3 id={`${id}-nl`} className="px-4 pt-3 text-sm font-medium">Nguyên liệu</h3>
            {kiemTra.length > 0 && <ul aria-label="Nên kiểm tra" className="divide-y">{kiemTra.map((item) => <li key={item.supply_item_id}
              className="flex min-h-12 items-center gap-3 px-4 py-2 text-sm">
              <p className="min-w-0 flex-1 font-medium">{item.name}</p>
              <p className="whitespace-nowrap tabular-nums">Còn {item.balance} {item.purchase_unit}</p>
              <Badge variant="destructive">Nên kiểm tra</Badge>
            </li>)}</ul>}
            {kiemTra.length === 0 && conLai.length === 0 && <p className="px-4 py-3 text-sm text-muted-foreground">Chưa có nguyên liệu nào.</p>}
            {conLai.length > 0 && <details className="px-4">
              <summary className="flex min-h-11 cursor-pointer items-center text-sm">{kiemTra.length > 0 ? `Các thứ khác (${conLai.length})` : `Xem nguyên liệu (${conLai.length})`}</summary>
              <ul className="divide-y pb-2 text-sm">{conLai.map((item) => <li key={item.supply_item_id} className="py-2">
                {item.name} · Còn {item.balance} {item.purchase_unit}
              </li>)}</ul>
            </details>}
          </div>
          <div className="min-w-0 border-t px-4 py-3 lg:border-t-0">
            <h3 className="mb-2 text-sm font-medium">{data.shortages.workers.name}</h3>
            {data.shortages.workers.status === "unavailable" ? <ChuaCo muc={data.shortages.workers} />
              : data.shortages.workers.short
                ? <p className="flex items-center gap-2 text-sm font-medium"><span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-destructive" />Thiếu {data.shortages.workers.missing_workers} người</p>
                : <p className="text-sm">Không thiếu người</p>}
          </div>
          <div className="min-w-0 border-t px-4 py-3 lg:border-t-0">
            <h3 className="mb-2 text-sm font-medium">Món</h3>
            {data.shortages.menu_items.items.length === 0 ? <p className="text-sm text-muted-foreground">Không món nào thiếu</p>
              : <ul className="space-y-1 text-sm">{data.shortages.menu_items.items.map((item, index) => <li key={index}>
                {item.name}: khách đặt {item.ordered}, đã ra {item.served}
              </li>)}</ul>}
          </div>
        </div>
      </ConThieuGi>
      <section id={khoiLucNay.toiThieu} aria-label="Nhập số tối thiểu" className="scroll-mt-4"><Card className={theSatMep}><CardContent>
        <FormToiThieu key={data.sale_date} data={data} />
      </CardContent></Card></section>
    </>}
  </section>;
}
