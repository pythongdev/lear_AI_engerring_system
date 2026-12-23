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

/** Neo của khối *Nguyên liệu* một ngày (nguyen-lieu-ngay.tsx): đích của R3 và của trang Tổng kết. */
export const KHOI_NGUYEN_LIEU = "nguyen-lieu";
// Khối chứa con số căn cứ của từng luật đề xuất (TQ-12) — một chỗ cho cả liên kết đề xuất lẫn làm nổi khối.
export const khoiCuaLuat: Record<MaLuat, string> = {
  R1: "ky-doanh-thu", R2: "ky-kenh", R3: KHOI_NGUYEN_LIEU, R4: "ky-nguoi-lam", R5: "ky-nguoi-lam", R6: "ky-doi-soat",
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

// canChuY: nhãn chữ *Cần chú ý* màu destructive; T-510 (bản thử 2) bỏ nền và viền đỏ, thẻ giữ nền trung tính.
// dem: nhãn đếm trung tính cạnh tiêu đề (đề xuất).
export function KhoiKy({ id, ten, canChuY = false, dem, children }: { id: string; ten: string; canChuY?: boolean; dem?: number; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={id} aria-labelledby={tieuDe} data-can-chu-y={canChuY || undefined} className="min-w-0 scroll-mt-4">
    <Card className={`h-full gap-3 ${theSatMep}`}>
    <CardHeader><CardTitle className="flex flex-wrap items-center gap-2"><h3 id={tieuDe}>{ten}</h3>
      {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}
      {dem !== undefined && dem > 0 && <Badge variant="secondary" className="tabular-nums">{dem}</Badge>}</CardTitle></CardHeader>
    <CardContent className="space-y-3">{children}</CardContent>
  </Card></section>;
}

function DoiSoat({ ngay }: { ngay: string[] }) {
  if (ngay.length === 0) return <p className="text-sm">Đã đối soát mọi ngày trong kỳ.</p>;
  // T-510 (chỗ đổi 5): ngày chưa đối soát thành lưới ô chạm ≥ 44 px, ghi đủ năm (kỳ tuần có thể vắt qua năm mới).
  return <>
    <p className="text-sm text-muted-foreground">Doanh thu kỳ chưa chắc: {ngay.length} ngày chưa đối soát.</p>
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">{ngay.map((d) => <li key={d}><Link href={duongSoNgay(d)}
      className="grid min-h-11 place-items-center rounded-lg border text-sm font-medium tabular-nums transition-colors hover:bg-muted">{ngayBanKy(d)}</Link></li>)}</ul>
  </>;
}

// TQG-07: một phần của thẻ gộp — mỗi phần vẫn là một vùng có id riêng (neo của đề xuất và dải Cần chú ý) và nhãn riêng.
function PhanKy({ id, ten, canChuY = false, children }: { id: string; ten: string; canChuY?: boolean; children: ReactNode }) {
  const tieuDe = useId();
  return <section id={id} aria-labelledby={tieuDe} data-can-chu-y={canChuY || undefined}
    className="min-w-0 scroll-mt-4 space-y-2 border-t px-4 py-4 first:border-t-0">
    <div className="flex flex-wrap items-center gap-2"><h3 id={tieuDe} className="font-semibold">{ten}</h3>
      {canChuY && <Badge variant="destructive">Cần chú ý</Badge>}</div>
    {children}
  </section>;
}

// T-510 (chỗ đổi 5): cột hạng theo thứ tự backend trả, số đứng bên phải; ba hạng đầu nền --brand-soft.
function DongBanChay({ hang, ten, so: soLuong }: { hang: number; ten: string; so: number }) {
  return <li className="flex min-h-11 items-center gap-3 py-2">
    <span className={`grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold tabular-nums ${hang <= 3 ? "bg-brand-soft text-brand-soft-foreground" : "bg-muted text-muted-foreground"}`}>{hang}</span>
    <span className="min-w-0 flex-1">{ten}</span>
    <span className="tabular-nums">× {soLuong}</span>
  </li>;
}

// TQG-07: bản thiết kế `DoanhThuKy` — một thẻ: tổng sau hoàn, theo kênh, đối soát, món bán chạy. Không vẽ thanh so sánh
// giữa các kênh: thanh phải chia tiền kênh cho tiền kênh lớn nhất, còn ADR-149 điểm 3 chỉ giao FE phép % đổi (cách đọc 5).
export function KhoiDoanhThuKy({ data }: { data: TongKet }) {
  const nay = data.current;
  const truoc = data.previous;
  const truocTheoKenh = new Map(truoc.by_channel.map((k) => [k.group_code, k.total_vnd]));
  const banChay = nay.best_sellers;
  const co = khoiCanChuY(data);
  return <Card className={`gap-0 py-0 ${theSatMep}`}>
    <PhanKy id="ky-doanh-thu" ten="Doanh thu trong kỳ" canChuY={co.has("ky-doanh-thu")}>
      <p className="text-3xl font-bold tabular-nums tracking-tight [overflow-wrap:anywhere]">{dinhDangTien(nay.revenue.total_vnd)}</p>
      <p className="text-sm text-muted-foreground">Sau hoàn · {nay.order_count} đơn (kỳ trước {truoc.order_count} đơn)</p>
      <p className="text-sm">Kỳ trước: {dinhDangTien(truoc.revenue.total_vnd)} · {chuPhanTram(nay.revenue.total_vnd, truoc.revenue.total_vnd)}</p>
      <p className="text-xs text-muted-foreground">Đơn là hoá đơn; một phiên bàn là một hoá đơn.</p>
      {data.unreconciled_dates.length > 0 && <p className="text-sm">
        <a href="#ky-doi-soat" className="inline-flex min-h-11 items-center underline">Doanh thu kỳ chưa chắc: {data.unreconciled_dates.length} ngày chưa đối soát.</a>
      </p>}
    </PhanKy>
    <PhanKy id="ky-kenh" ten="Theo kênh" canChuY={co.has("ky-kenh")}>
      <ul className="divide-y">{nay.by_channel.map((k) => {
        const kyTruoc = truocTheoKenh.get(k.group_code) ?? 0;
        return <li key={k.group_code} className="flex min-h-12 flex-wrap items-baseline gap-x-3 py-2">
          <span className="min-w-0 flex-1 text-sm font-medium">{tenKenh[k.group_code]}</span>
          <span className="whitespace-nowrap text-sm font-semibold tabular-nums">{dinhDangTien(k.total_vnd)}</span>
          <span className="w-full text-xs text-muted-foreground">kỳ trước {dinhDangTien(kyTruoc)} · {chuPhanTram(k.total_vnd, kyTruoc)}</span>
        </li>;
      })}</ul>
    </PhanKy>
    <PhanKy id="ky-doi-soat" ten="Đối soát" canChuY={co.has("ky-doi-soat")}>
      <DoiSoat ngay={data.unreconciled_dates} />
    </PhanKy>
    <PhanKy id="ky-ban-chay" ten="Món bán chạy">
      {banChay.items.length === 0 && banChay.combos.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có món nào bán trong kỳ.</p> : <>
        {banChay.items.length > 0 && <ol aria-label="Món lẻ" className="divide-y text-sm">{banChay.items.map((m, i) => <DongBanChay key={m.menu_item_id} hang={i + 1} ten={m.name} so={m.quantity} />)}</ol>}
        {banChay.combos.length > 0 && <ol aria-label="Combo" className="divide-y text-sm">{banChay.combos.map((m, i) => <DongBanChay key={m.menu_combo_id} hang={i + 1} ten={m.name} so={m.quantity} />)}</ol>}
      </>}
    </PhanKy>
  </Card>;
}
