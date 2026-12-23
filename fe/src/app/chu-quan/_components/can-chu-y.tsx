"use client";
// T-408 (chủ repo yêu cầu 2026-12-07): vùng *Cần chú ý* ở đầu trang Tổng quan. Mỗi mục chỉ đến từ cờ hay danh sách
// backend đã trả — status unavailable, short, check_reminder, món còn thiếu, phần chưa ra, unreconciled_dates, proposals.
// FE không đặt ngưỡng, không tự so hai số (ADR-149). Câu đề xuất dùng lại cauDeXuat; R6 không nhắc lại vì mục đối soát
// đã nói ngày chưa đối soát của cả kỳ. Hai nguồn đọc độc lập: nguồn này lỗi không giấu mục của nguồn kia.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId } from "react";
import { ChevronRight, TriangleAlert } from "lucide-react";

import type { components } from "@/lib/api/schema";

import { useTongKetKy, type TongKetKyData } from "./du-lieu-tong-ket-ky";
import { useTongQuan, type TongQuan } from "./du-lieu-tong-quan";
import { theSatMep } from "./khung-trang";
import { canCu, cauDeXuat } from "./khoi-de-xuat-ky";
import { KHOI_NGUYEN_LIEU } from "./khoi-doanh-thu-ky";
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
  if (nguoi.status === "unavailable") chuaCo("thieu-nguoi", nguoi, khoiLucNay.nguoiDangLam);
  else if (nguoi.short) {
    ra.push({ khoa: "thieu-nguoi", cau: `Thiếu ${nguoi.missing_workers} người so với số tối thiểu.`, href: `#${khoiLucNay.nguoiDangLam}`, xem: "Xem người đang làm", xuLy: { href: "/chu-quan/nhan-vien", ten: "Mở Nhân viên" } });
  }
  const kiemTra = d.shortages.supplies.items.filter((thu) => thu.check_reminder);
  if (kiemTra.length > 0) {
    ra.push({ khoa: "nguyen-lieu", cau: `Nên kiểm tra nguyên liệu: ${kiemTra.map((thu) => thu.name).join(", ")}.`, href: `#${KHOI_NGUYEN_LIEU}`, xem: "Xem nguyên liệu", xuLy: { href: kiemTra.length === 1 ? `/chu-quan/khoan-chi?thu=${kiemTra[0].supply_item_id}` : "/chu-quan/khoan-chi", ten: "Mở Khoản chi" } });
  }
  if (d.shortages.menu_items.items.length > 0) {
    ra.push({ khoa: "mon", cau: `Món khách đặt chưa ra đủ: ${d.shortages.menu_items.items.map((m) => m.name).join(", ")}.`, href: `#${khoiLucNay.conThieu}`, xem: "Xem còn thiếu", xuLy: { href: "/chu-quan/van-hanh", ten: "Mở Vận hành" } });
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

// T-510 (bản thử 2): câu có dấu *:* thì phần trước là dòng chính, phần sau (danh sách ngày, tên) là dòng phụ nhạt.
// Chỉ tách chuỗi đã ghép để bày — tên truy cập của link vẫn là nguyên câu.
function tachCau(cau: string): { chinh: string; phu?: string } {
  const bo = cau.replace(/\.$/, "");
  const i = bo.indexOf(": ");
  return i < 0 ? { chinh: bo } : { chinh: bo.slice(0, i), phu: bo.slice(i + 2) };
}

function DanhSach({ ten, muc }: { ten: string; muc: MucChuY[] }) {
  return <div role="group" aria-label={ten} className="min-w-0 px-4 pb-2 pl-6">
    <h3 className="pt-2 text-sm font-semibold text-muted-foreground">{ten} · {muc.length}</h3>
    <ul>{muc.map((m) => {
      const { chinh, phu } = tachCau(m.cau);
      return <li key={m.khoa} className="border-b last:border-b-0">
        <a href={m.href} aria-label={m.cau} className="group/viec flex min-h-11 items-center gap-3 py-2">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-destructive" />
          <span className="min-w-0 flex-1 text-sm">
            <span className="block font-medium underline-offset-4 group-hover/viec:underline">{chinh}</span>
            {phu && <span className="block text-muted-foreground">{phu}</span>}
          </span>
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </a>
        {m.xuLy && <Link href={m.xuLy.href} className="-mt-1 mb-1 ml-5 inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4">{m.xuLy.ten}</Link>}
      </li>;
    })}</ul>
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

  // T-510: nền thẻ trung tính, một vạch đỏ ở mép trái thay cho cả khối nền đỏ; từ 1024 px hai cột Lúc này · Kỳ.
  return <section id="can-chu-y" aria-labelledby={id} className="scroll-mt-4">
    <div className={`relative overflow-hidden rounded-xl border bg-card text-card-foreground before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-destructive ${theSatMep}`}>
      <div className="flex items-center gap-3 px-4 pb-2 pl-6 pt-4">
        <TriangleAlert aria-hidden="true" className="size-5 shrink-0 text-destructive" />
        <h2 id={id} className="text-base font-semibold">{tong > 0 ? `${tong} việc cần để ý` : "Cần chú ý"}</h2>
      </div>
      {(dangDoc || loiLucNay || loiKy) && <div className="space-y-2 px-4 pb-3 pl-6">
        {dangDoc && <p role="status" className="text-sm text-muted-foreground">Đang đọc…</p>}
        {loiLucNay && <p>Chưa đọc được phần Lúc này nên chưa biết có gì cần chú ý ở đó.</p>}
        {loiKy && <p>Chưa đọc được tổng kết kỳ nên chưa biết có gì cần chú ý ở kỳ này.</p>}
      </div>}
      <div className="grid lg:grid-cols-2 lg:gap-x-6">
        {lucNay.length > 0 && <DanhSach ten="Lúc này" muc={lucNay} />}
        {theoKy.length > 0 && <DanhSach ten={`Kỳ ${tenKy(period).toLowerCase()}`} muc={theoKy} />}
      </div>
    </div>
  </section>;
}
