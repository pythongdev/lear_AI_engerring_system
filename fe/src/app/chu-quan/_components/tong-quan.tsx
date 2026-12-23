"use client";
// Trang Tổng quan của chủ quán (P4A-02, shop-facts §8.6), đi theo một ngày bán (ADR-175, lane TQ3): mỗi khối một file, chi tiết mở
// bằng NganDay. Số nghiệp vụ do backend trả, màn không tự tính tiền (ADR-086); mục unavailable nói đúng lý do.

import { useQueryClient } from "@tanstack/react-query";
import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronRight, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { CanChuY } from "./can-chu-y";
import { ConNguoi } from "./con-nguoi";
import { useTongQuan } from "./du-lieu-tong-quan";
import { tenThu } from "./du-lieu-hom-nay";
import { DoanhThuNgay } from "./doanh-thu-ngay";
import { gioPhut, ngayDu } from "./khoi-ngay";
import { leChu, theSatMep, voTrang } from "./khung-trang";
import { LucNay } from "./luc-nay";
import { NguyenLieuNgay } from "./nguyen-lieu-ngay";
import { ThoiTietNgay } from "./thoi-tiet-ngay";
import { TongKetKy } from "./tong-ket-ky";

export function TrangTongQuan() {
  return <div className={`${voTrang} max-w-6xl space-y-6`}>
    <DauTrang />
    <Suspense fallback={<p role="status">Đang đọc…</p>}><CanChuY /></Suspense>
    <LoiVaoQuanLyNgay />
    <LucNay />
    <DoanhThuNgay />
    <NguyenLieuNgay />
    <ConNguoi />
    <ThoiTietNgay />
    <TongKetKy />
  </div>;
}

// Mọi nguồn trang này đọc; nút đọc lại làm mất hiệu lực đúng các khoá ấy (TQ3-01), không đụng phiên đăng nhập.
const NGUON_TRANG = new Set(["owner-overview", "owner-period-summary", "service-board", "counter/queue", "supply-items", "expense-categories",
  "staff-profiles", "accounts", "attendance-days", "arrival-notices", "leave-notices", "assigned-tasks", "weather-days"]);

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
