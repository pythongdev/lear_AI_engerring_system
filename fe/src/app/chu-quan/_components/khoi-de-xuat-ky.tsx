"use client";
// TQ-12: tóm tắt kỳ và đề xuất cải thiện. Tóm tắt chỉ ghép số backend đã trả, không thêm kết luận. Đề xuất: backend trả
// rule_code + params (ADR-149 điểm 9 và Sửa đổi 2026-12-03); câu chữ ghép ở đây, không mang người, mỗi câu có liên kết tới khối
// chứa con số căn cứ. Gợi ý, chủ quán quyết.

import type { components } from "@/lib/api/schema";

import { dinhDangTien, KhoiKy, ngayBanKy, tenKenh } from "./khoi-doanh-thu-ky";
import { chuPhanTram, phanTramDoi } from "./phan-tram-doi";

type TongKet = components["schemas"]["OwnerPeriodSummary"];
type DeXuat = TongKet["proposals"][number];

function dsNgay(ngay: string[]) { return ngay.map(ngayBanKy).join(", "); }

export function TomTatKy({ data }: { data: TongKet }) {
  const nay = data.current;
  const truoc = data.previous;
  const chuaDoiSoat = data.unreconciled_dates.length;
  return <section id="ky-tom-tat" aria-label="Tóm tắt kỳ" className="space-y-1">
    <p>Doanh thu {dinhDangTien(nay.revenue.total_vnd)} ({phanTramDoi(nay.revenue.total_vnd, truoc.revenue.total_vnd) === null
      ? "kỳ trước không có doanh thu để so" : `${chuPhanTram(nay.revenue.total_vnd, truoc.revenue.total_vnd)} so với kỳ trước`}),
      {" "}{nay.order_count} đơn.</p>
    <p>{nay.people} người làm, {nay.work_days} ngày công.</p>
    {chuaDoiSoat > 0 && <p>Doanh thu kỳ chưa chắc: {chuaDoiSoat} ngày chưa đối soát.</p>}
  </section>;
}

const canCu: Record<DeXuat["rule_code"], { href: string; ten: string }> = {
  R1: { href: "#ky-doanh-thu", ten: "Xem doanh thu" },
  R2: { href: "#ky-kenh", ten: "Xem theo kênh" },
  R3: { href: "#ky-can-mua", ten: "Xem cần mua thêm" },
  R4: { href: "#ky-nguoi-lam", ten: "Xem người làm" },
  R5: { href: "#ky-nguoi-lam", ten: "Xem người làm" },
  R6: { href: "#ky-doi-soat", ten: "Xem đối soát" },
};

function cauDeXuat(d: DeXuat, data: TongKet): string {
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
  return <KhoiKy id="ky-de-xuat" ten="Đề xuất cải thiện">
    <p className="text-sm font-medium">Gợi ý, chủ quán quyết.</p>
    {data.proposals.length === 0 ? <p>Không có đề xuất nào trong kỳ này.</p> : <ul className="space-y-2">
      {data.proposals.map((d) => <li key={d.rule_code}>
        <span className="text-muted-foreground">{d.rule_code}</span> {cauDeXuat(d, data)}{" "}
        <a href={canCu[d.rule_code].href} className="underline">{canCu[d.rule_code].ten}</a>
      </li>)}
    </ul>}
  </KhoiKy>;
}
