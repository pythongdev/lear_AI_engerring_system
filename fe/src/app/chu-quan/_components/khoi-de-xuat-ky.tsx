"use client";
// TQ-12, bày lại ở TQ3-05: đề xuất trong kỳ. Backend trả rule_code + params (ADR-149 điểm 9 và Sửa đổi 2026-12-03); câu chữ ghép ở đây,
// không mang người, mỗi câu có lối tới chỗ chứa con số căn cứ và mở phần ấy ra (HNG-09). Gợi ý, chủ quán quyết.

import { ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { TongKetKyData } from "./du-lieu-tong-ket-ky";
import { dsKy, khoiCuaLuat, PhanKy, ngayBanKy, tenKenh } from "./khoi-doanh-thu-ky";
import { chuPhanTram } from "./phan-tram-doi";

type TongKet = TongKetKyData;
type DeXuat = TongKet["proposals"][number];

function dsNgay(ngay: string[]) { return ngay.map(ngayBanKy).join(", "); }

const tenCanCu: Record<DeXuat["rule_code"], string> = {
  R1: "Xem tiền bán", R2: "Xem theo kênh", R3: "Xem nguyên liệu", R4: "Xem người làm", R5: "Xem người làm", R6: "Xem ngày chưa đối soát",
};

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

/** Dòng tóm tắt khi gập: đếm thứ, kênh, ngày; tên và ngày cụ thể ở trong phần. */
export function tomDeXuat(ds: DeXuat[], data: TongKet): string {
  if (ds.length === 0) return "Không có đề xuất nào trong kỳ này";
  const [d] = ds, p = d.params;
  const dau = d.rule_code === "R2" ? `Doanh thu giảm từ 20% trở lên ở ${p.group_codes.length} kênh`
    : d.rule_code === "R3" ? `${p.supply_item_ids.length} thứ còn dùng ít hơn số ngày muốn đủ`
      : cauDeXuat(d, data).split(": ")[0].replace(/\.$/, "");
  return ds.length === 1 ? dau : `${dau}, và ${ds.length - 1} đề xuất khác`;
}

const lopLoi = "min-h-11 w-fit gap-1 px-0 text-sm font-semibold text-brand underline-offset-4 hover:bg-transparent hover:underline";

export function KhoiDeXuatKy({ data }: { data: TongKet }) {
  const ds = data.proposals;
  return <PhanKy id="ky-dx" ma="DeXuatKy" ten={`Đề xuất · ${ds.length}`} tom={tomDeXuat(ds, data)}>
    {ds.length === 0 ? <p className="text-sm">Không có đề xuất nào trong kỳ này.</p> : <ul aria-label="Đề xuất trong kỳ" className={dsKy}>
      {ds.map((d) => <li key={d.rule_code} className="pt-2 [overflow-wrap:anywhere]"><p>{cauDeXuat(d, data)}</p>
        <Button asChild variant="ghost" className={lopLoi}><a href={`#${khoiCuaLuat[d.rule_code]}`}>{tenCanCu[d.rule_code]}<ChevronRight aria-hidden="true" className="size-4" /></a></Button>
      </li>)}
    </ul>}
    <p className="text-sm text-muted-foreground">Gợi ý, chủ quán quyết.</p>
  </PhanKy>;
}
