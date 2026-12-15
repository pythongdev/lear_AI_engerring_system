"use client";
// T-408 (chủ repo yêu cầu 2026-12-07): vùng *Cần chú ý* ở đầu trang Tổng quan. Mỗi mục chỉ đến từ cờ hay danh sách
// backend đã trả — status unavailable, short, check_reminder, món còn thiếu, phần chưa ra, unreconciled_dates, proposals.
// FE không đặt ngưỡng, không tự so hai số (ADR-149). Câu đề xuất dùng lại cauDeXuat; R6 không nhắc lại vì mục đối soát
// đã nói ngày chưa đối soát của cả kỳ. Hai nguồn đọc độc lập: nguồn này lỗi không giấu mục của nguồn kia.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId } from "react";
import { TriangleAlert } from "lucide-react";

import type { components } from "@/lib/api/schema";

import { useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { useTongQuan, type TongQuan } from "./du-lieu-tong-quan";
import { theSatMep } from "./khung-trang";
import { canCu, cauDeXuat } from "./khoi-de-xuat-ky";
import { kyTheoUrl, tenKy } from "./tong-ket-ky";

type MucChuY = { khoa: string; cau: string; href: string; xem: string; xuLy?: { href: string; ten: string } };

export const lyDoChuaCo: Record<components["schemas"]["OverviewUnavailable"]["reason"], string> = {
  daily_minimum_missing: "Chưa nhập số tối thiểu của ngày",
  workers_present_missing: "POS chưa khai số người đang làm",
};

// Các khối của phần Lúc này mà vùng này dẫn tới (id cố định ở tong-quan.tsx).
export const khoiLucNay = {
  tienDo: "ln-tien-do",
  nguoiDangLam: "ln-nguoi-dang-lam",
  conThieu: "ln-con-thieu",
  conThieuGi: "ln-con-thieu-gi",
  toiThieu: "ln-so-toi-thieu",
} as const;

export function mucLucNay(d: TongQuan): MucChuY[] {
  const ra: MucChuY[] = [];
  const daNoi = new Set<string>();
  const chuaCo = (khoa: string, muc: components["schemas"]["OverviewUnavailable"], href: string) => {
    if (daNoi.has(muc.reason)) return;
    daNoi.add(muc.reason);
    ra.push({ khoa, cau: `${lyDoChuaCo[muc.reason]}.`, href: `#${href}`, xem: "Nhập ở đây" });
  };
  if (d.sales_progress.status === "unavailable") chuaCo("tien-do", d.sales_progress, khoiLucNay.toiThieu);
  if (d.workers_present.status === "unavailable") chuaCo("nguoi-dang-lam", d.workers_present, khoiLucNay.nguoiDangLam);
  const nguoi = d.shortages.workers;
  if (nguoi.status === "unavailable") chuaCo("thieu-nguoi", nguoi, khoiLucNay.conThieuGi);
  else if (nguoi.short) {
    ra.push({ khoa: "thieu-nguoi", cau: `Thiếu ${nguoi.missing_workers} người so với số tối thiểu.`, href: `#${khoiLucNay.conThieuGi}`, xem: "Xem còn thiếu gì", xuLy: { href: "/chu-quan/nhan-vien", ten: "Mở Nhân viên" } });
  }
  const kiemTra = d.shortages.supplies.items.filter((thu) => thu.check_reminder);
  if (kiemTra.length > 0) {
    ra.push({ khoa: "nguyen-lieu", cau: `Nên kiểm tra nguyên liệu: ${kiemTra.map((thu) => thu.name).join(", ")}.`, href: `#${khoiLucNay.conThieuGi}`, xem: "Xem còn thiếu gì", xuLy: { href: kiemTra.length === 1 ? `/chu-quan/khoan-chi?thu=${kiemTra[0].supply_item_id}` : "/chu-quan/khoan-chi", ten: "Mở Khoản chi" } });
  }
  if (d.shortages.menu_items.items.length > 0) {
    ra.push({ khoa: "mon", cau: `Món khách đặt chưa ra đủ: ${d.shortages.menu_items.items.map((m) => m.name).join(", ")}.`, href: `#${khoiLucNay.conThieuGi}`, xem: "Xem còn thiếu gì", xuLy: { href: "/chu-quan/van-hanh", ten: "Mở Vận hành" } });
  }
  if (d.missing_portions.rows.some((row) => row.quantity > 0)) {
    ra.push({ khoa: "phan", cau: "Bếp còn phần khách đặt chưa ra.", href: `#${khoiLucNay.conThieu}`, xem: "Xem còn thiếu", xuLy: { href: "/chu-quan/van-hanh", ten: "Mở Vận hành" } });
  }
  return ra;
}

export function mucKy(d: TongKetKyData): MucChuY[] {
  const ra: MucChuY[] = [];
  if (d.unreconciled_dates.length > 0) {
    ra.push({ khoa: "doi-soat", cau: `${d.unreconciled_dates.length} ngày trong kỳ chưa đối soát, doanh thu kỳ chưa chắc.`, href: "#ky-doi-soat", xem: "Xem đối soát" });
  }
  for (const de of d.proposals) {
    if (de.rule_code === "R6") continue;
    const dich = canCu(de.rule_code);
    ra.push({ khoa: de.rule_code, cau: cauDeXuat(de, d), href: dich.href, xem: dich.ten });
  }
  return ra;
}

function DanhSach({ ten, muc }: { ten: string; muc: MucChuY[] }) {
  return <div role="group" aria-label={ten} className="space-y-2">
    <h3 className="text-sm font-medium text-muted-foreground">{ten}</h3>
    {/* Lưới hai cột: chấm ở cột trái luôn đứng cạnh dòng đầu của câu, câu dài xuống dòng trong cột phải. */}
    <ul>{muc.map((m) => <li key={m.khoa} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2">
      <span aria-hidden="true" className="leading-11 text-destructive">•</span>
      <span className="flex min-w-0 flex-wrap items-center gap-x-3">
        <a href={m.href} className="inline-flex min-h-11 items-start py-3 text-sm leading-5 underline">{m.cau}</a>
        {m.xuLy && <Link href={m.xuLy.href} className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline">{m.xuLy.ten}</Link>}
      </span>
    </li>)}</ul>
  </div>;
}

export function CanChuY() {
  const id = useId();
  const thamSo = useSearchParams();
  const period = kyTheoUrl(thamSo.get("ky"));
  const tongQuan = useTongQuan();
  const ky = useTongKetKy(period);
  const lucNay = tongQuan.data ? mucLucNay(tongQuan.data) : [];
  const theoKy = ky.data ? mucKy(ky.data) : [];
  const tong = lucNay.length + theoKy.length;
  const dangDoc = tongQuan.isPending || ky.isPending;
  const loiLucNay = tongQuan.isError && !tongQuan.data;
  const loiKy = ky.isError && !ky.data;

  if (!dangDoc && tong === 0 && !tongQuan.isError && !ky.isError) return null;

  return <section id="can-chu-y" aria-labelledby={id} className="scroll-mt-4">
    <div className={`${theSatMep} rounded-md border border-destructive/40 bg-destructive/5 p-4`}>
      <div className="flex items-start gap-3">
        <TriangleAlert aria-hidden="true" className="size-5 shrink-0 text-destructive" />
        <div className="min-w-0 flex-1 space-y-2">
          <h2 id={id} className="text-base font-semibold">{tong > 0 ? `${tong} việc cần để ý` : "Cần chú ý"}</h2>
          {dangDoc && <p role="status" className="text-sm text-muted-foreground">Đang đọc…</p>}
          {loiLucNay && <p>Chưa đọc được phần Lúc này nên chưa biết có gì cần chú ý ở đó.</p>}
          {loiKy && <p>Chưa đọc được tổng kết kỳ nên chưa biết có gì cần chú ý ở kỳ này.</p>}
          {lucNay.length > 0 && <DanhSach ten="Lúc này" muc={lucNay} />}
          {theoKy.length > 0 && <DanhSach ten={`Kỳ ${tenKy(period).toLowerCase()}`} muc={theoKy} />}
        </div>
      </div>
    </div>
  </section>;
}
