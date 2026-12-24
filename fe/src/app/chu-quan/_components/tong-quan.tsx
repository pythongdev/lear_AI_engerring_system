"use client";
// Trang Tổng quan của chủ quán (P4A-02, shop-facts §8.6), đi theo một ngày bán (ADR-175, lane TQ3): mỗi khối một file, chi tiết mở
// bằng NganDay. Số nghiệp vụ do backend trả, màn không tự tính tiền (ADR-086); mục unavailable nói đúng lý do.

import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";

import { CanChuY } from "./can-chu-y";
import { ConNguoi } from "./con-nguoi";
import { DauTrang } from "./dau-trang-ngay";
import { DoanhThuNgay } from "./doanh-thu-ngay";
import { theSatMep, voTrang } from "./khung-trang";
import { LucNay } from "./luc-nay";
import { NguyenLieuNgay } from "./nguyen-lieu-ngay";
import { ThoiTietNgay } from "./thoi-tiet-ngay";
import { TongKetKy } from "./tong-ket-ky";

export function TrangTongQuan() {
  return <div className={`${voTrang} max-w-6xl space-y-6`}>
    <DauTrang ten="Tổng quan" />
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
