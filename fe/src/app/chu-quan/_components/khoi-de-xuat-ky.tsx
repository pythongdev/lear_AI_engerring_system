"use client";
// TQ-12, bày lại ở TQ3-05: đề xuất trong kỳ. Backend trả rule_code + params (ADR-149 điểm 9 và Sửa đổi 2026-12-03); câu chữ ghép ở đây,
// không mang người, mỗi câu có lối tới chỗ chứa con số căn cứ: R4 · R5 mở ngăn *Số người từng ngày*, luật khác là liên kết. Gợi ý, chủ quán quyết.

import { ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { TongKetKyData } from "./du-lieu-tong-ket-ky";
import { dsKy, khoiCuaLuat, MucKy, ngayBanKy, tenKenh } from "./khoi-doanh-thu-ky";
import { chuPhanTram } from "./phan-tram-doi";

type TongKet = TongKetKyData;
type DeXuat = TongKet["proposals"][number];

function dsNgay(ngay: string[]) { return ngay.map(ngayBanKy).join(", "); }

const tenCanCu: Record<DeXuat["rule_code"], string> = {
  R1: "Xem tiền bán", R2: "Xem theo kênh", R3: "Xem nguyên liệu", R4: "Xem số người từng ngày", R5: "Xem số người từng ngày", R6: "Xem ngày chưa đối soát",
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

const lopLoi = "min-h-11 w-fit gap-1 px-0 text-sm font-semibold text-brand underline-offset-4 hover:bg-transparent hover:underline";

export function KhoiDeXuatKy({ data, moSoNguoi }: { data: TongKet; moSoNguoi: () => void }) {
  return <MucKy id="ky-de-xuat" ten="Đề xuất trong kỳ">
    <p className="text-sm text-muted-foreground">Gợi ý, chủ quán quyết.</p>
    {data.proposals.length === 0 ? <p className="text-sm">Không có đề xuất nào trong kỳ này.</p> : <ul aria-label="Đề xuất trong kỳ" className={dsKy}>
      {data.proposals.map((d) => {
        const chu = <>{tenCanCu[d.rule_code]}<ChevronRight aria-hidden="true" className="size-4" /></>;
        return <li key={d.rule_code} className="pt-2 [overflow-wrap:anywhere]"><p>{cauDeXuat(d, data)}</p>
          {d.rule_code === "R4" || d.rule_code === "R5"
            ? <Button type="button" variant="ghost" aria-haspopup="dialog" className={lopLoi} onClick={moSoNguoi}>{chu}</Button>
            : <Button asChild variant="ghost" className={lopLoi}><a href={`#${khoiCuaLuat[d.rule_code]}`}>{chu}</a></Button>}
        </li>;
      })}
    </ul>}
  </MucKy>;
}
