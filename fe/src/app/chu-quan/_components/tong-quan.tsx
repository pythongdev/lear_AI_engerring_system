"use client";
// Trang Tổng quan của chủ quán (P4A-02, shop-facts §8.6), đi theo một ngày bán (ADR-175, lane TQ3): mỗi khối một file, chi tiết mở
// bằng NganDay. Số nghiệp vụ do backend trả, màn không tự tính tiền (ADR-086); mục unavailable nói đúng lý do.

import { useQueryClient } from "@tanstack/react-query";
import { Suspense, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, ChevronRight, RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { components } from "@/lib/api/schema";

import { CanChuY, khoiLucNay, lyDoChuaCo } from "./can-chu-y";
import { useTongQuan } from "./du-lieu-tong-quan";
import { tenThu } from "./du-lieu-hom-nay";
import { DoanhThuNgay } from "./doanh-thu-ngay";
import { gioPhut, ngayDu } from "./khoi-ngay";
import { leChu, theSatMep, voTrang } from "./khung-trang";
import { LucNay } from "./luc-nay";
import { NguyenLieuNgay } from "./nguyen-lieu-ngay";
import { TongKetKy } from "./tong-ket-ky";

function TheSo({ ten, id, canChuY = false, children }: { ten: string; id?: string; canChuY?: boolean; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={id} aria-labelledby={tieuDe} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <Card className="flex h-full min-h-32 min-w-0 flex-col gap-1 py-4">
      <CardHeader className="space-y-0 px-4"><CardTitle className="flex flex-col items-start gap-1">
        <h2 id={tieuDe} className="text-sm font-normal text-muted-foreground">{ten}</h2>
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

export function TrangTongQuan() {
  return <div className={`${voTrang} max-w-6xl space-y-6`}>
    <DauTrang />
    <Suspense fallback={<p role="status">Đang đọc…</p>}><CanChuY /></Suspense>
    <LoiVaoQuanLyNgay />
    <LucNay />
    <DoanhThuNgay />
    <NguyenLieuNgay />
    <PhanCu />
    <TongKetKy />
  </div>;
}

// Mọi nguồn trang này đọc; nút đọc lại làm mất hiệu lực đúng các khoá ấy (TQ3-01), không đụng phiên đăng nhập.
const NGUON_TRANG = new Set(["owner-overview", "owner-period-summary", "service-board", "counter/queue", "supply-items", "expense-categories"]);

function DauTrang() {
  const query = useTongQuan();
  const queryClient = useQueryClient();
  const [dangDocLai, setDangDocLai] = useState(false);
  const khoaDocLai = useRef(false);

  async function docLai() {
    if (khoaDocLai.current) return;
    khoaDocLai.current = true;
    setDangDocLai(true);
    try {
      await queryClient.invalidateQueries({ predicate: (q) => NGUON_TRANG.has(String(q.queryKey[0])) });
    } finally {
      khoaDocLai.current = false;
      setDangDocLai(false);
    }
  }

  return <header data-component="DauTrang" className={`flex items-center justify-between gap-4 ${leChu}`}>
    <div className="min-w-0">
      <h1 className="text-2xl font-semibold">Tổng quan</h1>
      {query.data && <p className="text-sm text-muted-foreground">
        {tenThu(query.data.sale_date)} {ngayDu(query.data.sale_date)}, đọc lúc {gioPhut(query.data.read_at)}
      </p>}
    </div>
    <Button type="button" variant="outline" size="icon" className="min-h-11 min-w-11 shrink-0"
      aria-label="Đọc lại số liệu" aria-busy={dangDocLai} disabled={dangDocLai} onClick={docLai}>
      <RefreshCw className={`size-5 ${dangDocLai ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden="true" />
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

// Khối của bản cũ còn chờ khối thay: người đang làm (TQ3-04).
function PhanCu() {
  const data = useTongQuan().data;
  if (!data) return null;
  const thieuNguoi = data.shortages.workers;
  return <div className={leChu}>
    <TheSo ten={data.workers_present.name} id={khoiLucNay.nguoiDangLam} canChuY={data.workers_present.status === "unavailable"}>
      {data.workers_present.status === "available"
        ? <>
          <p className="text-3xl font-bold tabular-nums tracking-tight">{data.workers_present.worker_count} người</p>
          {thieuNguoi.status === "unavailable" ? <ChuaCo muc={thieuNguoi} />
            : thieuNguoi.short ? <Badge variant="destructive" className="w-fit text-sm">Thiếu {thieuNguoi.missing_workers} người</Badge>
              : <p className="text-sm">Không thiếu người</p>}
        </>
        : <ChuaCo muc={data.workers_present} />}
    </TheSo>
  </div>;
}
