"use client";
// TQ-12: tóm tắt kỳ và đề xuất cải thiện. Tóm tắt chỉ ghép số backend đã trả, không thêm kết luận. Đề xuất: backend trả
// rule_code + params (ADR-149 điểm 9 và Sửa đổi 2026-12-03); câu chữ ghép ở đây, không mang người, mỗi câu có liên kết tới khối
// chứa con số căn cứ. Gợi ý, chủ quán quyết.

import type { ReactNode } from "react";

import type { components } from "@/lib/api/schema";

import { dinhDangTien, khoiCuaLuat, KhoiKy, ngayBanKy, tenKenh } from "./khoi-doanh-thu-ky";
import { leChu } from "./khung-trang";
import { chuPhanTram, phanTramDoi } from "./phan-tram-doi";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type DeXuat = TongKet["proposals"][number];

function dsNgay(ngay: string[]) { return ngay.map(ngayBanKy).join(", "); }

// TQG-06 (lời chủ repo 2026-12-15 số 3): ba ô số thay bốn câu — tiền đủ đồng kèm % đổi (phép duy nhất, phan-tram-doi.ts),
// người làm kèm ngày công, số ngày chưa đối soát. Màu chỉ token ADR-152: giảm dùng destructive, tăng giữ chữ thường.
function ODoi({ nay, truoc }: { nay: number; truoc: number }) {
  const p = phanTramDoi(nay, truoc);
  if (p === null) return <span className="text-xs text-muted-foreground">Kỳ trước không có doanh thu để so</span>;
  const nhan = p === 0 ? "Không đổi so với kỳ trước" : `${p > 0 ? "Tăng" : "Giảm"} ${Math.abs(p)}% so với kỳ trước`;
  return <span aria-label={nhan} className={`text-xs font-medium tabular-nums ${p < 0 ? "text-destructive" : ""}`}>
    <span aria-hidden="true">{p === 0 ? "= 0%" : `${p > 0 ? "↑" : "↓"} ${Math.abs(p)}%`}</span>
  </span>;
}

function OSo({ ten, children }: { ten: string; children: ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border bg-card p-3">
    <span className="text-xs text-muted-foreground">{ten}</span>
    {children}
  </div>;
}

export function TomTatKy({ data }: { data: TongKet }) {
  const nay = data.current;
  const truoc = data.previous;
  return <section id="ky-tom-tat" aria-label="Tóm tắt kỳ" className={`grid grid-cols-3 gap-2 ${leChu}`}>
    <OSo ten="Tiền bán">
      <strong className="text-sm font-semibold tabular-nums [overflow-wrap:anywhere]">{dinhDangTien(nay.revenue.total_vnd).replace(" ", "\u00a0")}</strong>
      <ODoi nay={nay.revenue.total_vnd} truoc={truoc.revenue.total_vnd} />
    </OSo>
    <OSo ten="Người làm">
      <strong className="text-base font-semibold tabular-nums">{nay.people}</strong>
      <span className="text-xs text-muted-foreground">{nay.work_days} ngày công</span>
    </OSo>
    <OSo ten="Chưa đối soát">
      <strong className={`text-base font-semibold tabular-nums ${data.unreconciled_dates.length > 0 ? "text-destructive" : ""}`}>{data.unreconciled_dates.length}</strong>
      <span className="text-xs text-muted-foreground">ngày</span>
    </OSo>
  </section>;
}

const tenCanCu: Record<DeXuat["rule_code"], string> = {
  R1: "Xem doanh thu", R2: "Xem theo kênh", R3: "Xem cần mua thêm", R4: "Xem người làm", R5: "Xem người làm", R6: "Xem đối soát",
};
export function canCu(ma: DeXuat["rule_code"]) { return { href: `#${khoiCuaLuat[ma]}`, ten: tenCanCu[ma] }; }

export function cauDeXuat(d: DeXuat, data: TongKet): string {
  const p = d.params;
  switch (d.rule_code) {
    case "R1": return `Doanh thu kỳ này ${chuPhanTram(data.current.revenue.total_vnd, data.previous.revenue.total_vnd)} so với kỳ trước.`;
    case "R2": return `Doanh thu giảm từ 20% trở lên ở: ${p.group_codes.map((m) => tenKenh[m as keyof typeof tenKenh] ?? m).join(", ")}.`;
    case "R3": {
      const ten = new Map(data.supply.map((t) => [t.supply_item_id, t.name]));
      return `Còn dùng ít hơn số ngày muốn đủ: ${p.supply_item_ids.map((id) => ten.get(id) ?? `nguyên liệu số ${id}`).join(", ")}.`;
    }
    case "R4": return `${p.dates.length} ngày số người POS khai ít hơn số tối thiểu: ${dsNgay(p.dates)}.`;
    case "R5": return `${p.dates.length} ngày chưa nhập số tối thiểu: ${dsNgay(p.dates)}.`;
    case "R6": return `${p.dates.length} ngày trước hôm nay chưa đối soát: ${dsNgay(p.dates)}.`;
  }
}

export function KhoiDeXuatKy({ data }: { data: TongKet }) {
  return <KhoiKy id="ky-de-xuat" ten="Đề xuất cải thiện" canChuY={data.proposals.length > 0}>
    <p className="text-sm font-medium">Gợi ý, chủ quán quyết.</p>
    {data.proposals.length === 0 ? <p className="text-sm">Không có đề xuất nào trong kỳ này.</p> : <ul className="divide-y text-sm">
      {data.proposals.map((d) => <li key={d.rule_code} className="py-2 leading-6">
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold">{d.rule_code}</code> {cauDeXuat(d, data)}{" "}
        <a href={canCu(d.rule_code).href} className="inline-flex min-h-11 items-center underline">{canCu(d.rule_code).ten}</a>
      </li>)}
    </ul>}
  </KhoiKy>;
}
