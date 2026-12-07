"use client";
// TQ-10: doanh thu, kênh, đối soát, món bán chạy của tổng kết theo kỳ. Mọi số tiền là số backend trả (ADR-086, ADR-149);
// trình duyệt chỉ định dạng, riêng phần trăm thay đổi đi qua phanTramDoi (ADR-149 điểm 3). Chữ *đã đối soát* chỉ hiện khi
// unreconciled_dates rỗng (ADR-149 điểm 4).

import Link from "next/link";
import { useId, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { components } from "@/lib/api/schema";

import { theSatMep } from "./khung-trang";
import { chuPhanTram } from "./phan-tram-doi";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type MaKenh = components["schemas"]["ChannelRevenue"]["group_code"];
type MaLuat = TongKet["proposals"][number]["rule_code"];

// Khối chứa con số căn cứ của từng luật đề xuất (TQ-12) — một chỗ cho cả liên kết đề xuất lẫn làm nổi khối.
export const khoiCuaLuat: Record<MaLuat, string> = {
  R1: "ky-doanh-thu", R2: "ky-kenh", R3: "ky-can-mua", R4: "ky-nguoi-lam", R5: "ky-nguoi-lam", R6: "ky-doi-soat",
};
// T-408: khối nào đang có cờ backend — khối căn cứ của mỗi đề xuất, khối đối soát khi còn ngày chưa đối soát, khối đề xuất
// khi có đề xuất. Chỉ đọc danh sách backend trả; FE không đặt ngưỡng.
export function khoiCanChuY(data: TongKet): Set<string> {
  const ra = new Set(data.proposals.map((d) => khoiCuaLuat[d.rule_code]));
  if (data.unreconciled_dates.length > 0) ra.add("ky-doi-soat");
  if (data.proposals.length > 0) ra.add("ky-de-xuat");
  return ra;
}

const so = new Intl.NumberFormat("vi-VN");
export function dinhDangTien(vnd: number) { return `${so.format(vnd)} đ`; }
export function ngayBanKy(ngay: string) { return ngay.split("-").reverse().join("/"); }
// T-407: mỗi ngày bán trong kỳ dẫn sang sổ một ngày; ngày đi nguyên chuỗi backend trả.
export function duongSoNgay(ngay: string) { return `/chu-quan/tong-ket?ngay=${ngay}`; }

export const tenKenh: Record<MaKenh, string> = {
  table_session: "Tại bàn (quét QR và nhân viên đặt hộ)",
  delivery: "Web giao hàng",
  pickup: "Web đến lấy",
  phone_preorder: "Đặt trước qua điện thoại",
};

// canChuY: viền và nền nhấn bằng token destructive kèm nhãn chữ *Cần chú ý* (không chỉ màu).
export function KhoiKy({ id, ten, canChuY = false, children }: { id: string; ten: string; canChuY?: boolean; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={id} aria-labelledby={tieuDe} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <Card className={`h-full ${theSatMep} ${canChuY ? "ring-destructive/40 bg-destructive/5 max-sm:border-destructive/40" : ""}`}>
    <CardHeader><CardTitle className="flex flex-wrap items-center gap-2"><h3 id={tieuDe}>{ten}</h3>
      {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}</CardTitle></CardHeader>
    <CardContent className="space-y-3">{children}</CardContent>
  </Card></section>;
}

function DoiSoat({ ngay }: { ngay: string[] }) {
  if (ngay.length === 0) return <p>Đã đối soát mọi ngày trong kỳ.</p>;
  return <>
    <p>Doanh thu kỳ chưa chắc: {ngay.length} ngày chưa đối soát.</p>
    <ul className="list-disc pl-5">{ngay.map((d) => <li key={d}><Link href={duongSoNgay(d)} className="underline">{ngayBanKy(d)}</Link></li>)}</ul>
  </>;
}

export function KhoiDoanhThuKy({ data }: { data: TongKet }) {
  const nay = data.current;
  const truoc = data.previous;
  const truocTheoKenh = new Map(truoc.by_channel.map((k) => [k.group_code, k.total_vnd]));
  const banChay = nay.best_sellers;
  const co = khoiCanChuY(data);
  return <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
    <KhoiKy id="ky-doanh-thu" ten="Doanh thu trong kỳ" canChuY={co.has("ky-doanh-thu")}>
      <p className="text-3xl font-semibold tracking-tight">{dinhDangTien(nay.revenue.total_vnd)}</p>
      <p>Kỳ trước: {dinhDangTien(truoc.revenue.total_vnd)} · {chuPhanTram(nay.revenue.total_vnd, truoc.revenue.total_vnd)}</p>
      <p>{nay.order_count} đơn (kỳ trước {truoc.order_count} đơn)</p>
      <p className="text-sm text-muted-foreground">Đơn là hoá đơn; một phiên bàn là một hoá đơn.</p>
      {data.unreconciled_dates.length > 0 && <p className="text-sm">
        <a href="#ky-doi-soat" className="underline">Doanh thu kỳ chưa chắc: {data.unreconciled_dates.length} ngày chưa đối soát.</a>
      </p>}
    </KhoiKy>
    <KhoiKy id="ky-kenh" ten="Theo kênh" canChuY={co.has("ky-kenh")}>
      <ul className="space-y-2">{nay.by_channel.map((k) => {
        const kyTruoc = truocTheoKenh.get(k.group_code) ?? 0;
        return <li key={k.group_code}>
          <p className="font-medium">{tenKenh[k.group_code]}</p>
          <p>{dinhDangTien(k.total_vnd)} · kỳ trước {dinhDangTien(kyTruoc)} · {chuPhanTram(k.total_vnd, kyTruoc)}</p>
        </li>;
      })}</ul>
    </KhoiKy>
    <KhoiKy id="ky-doi-soat" ten="Đối soát" canChuY={co.has("ky-doi-soat")}>
      <DoiSoat ngay={data.unreconciled_dates} />
    </KhoiKy>
    <KhoiKy id="ky-ban-chay" ten="Món bán chạy">
      {banChay.items.length === 0 && banChay.combos.length === 0 ? <p>Chưa có món nào bán trong kỳ.</p> : <>
        {banChay.items.length > 0 && <ul aria-label="Món lẻ">{banChay.items.map((m) => <li key={m.menu_item_id}>{m.name} × {m.quantity}</li>)}</ul>}
        {banChay.combos.length > 0 && <ul aria-label="Combo">{banChay.combos.map((m) => <li key={m.menu_combo_id}>{m.name} × {m.quantity}</li>)}</ul>}
      </>}
    </KhoiKy>
  </div>;
}
