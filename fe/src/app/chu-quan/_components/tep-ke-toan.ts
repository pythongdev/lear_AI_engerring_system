// TKY-24 A3: tệp từng ngày của kỳ để chủ quán đưa kế toán. Mọi ô là số backend trả, màn không cộng. Dấu ; và BOM để Excel tiếng Việt mở đúng cột, đúng dấu.
import type { components } from "@/lib/api/schema";

type K = components["schemas"];
export const KET: Record<K["OwnerPeriodAccountingDay"]["till_status"], string> = { reconciled: "Đã đối soát", uncounted: "Đóng không đếm", open: "Chưa đối soát" };
const COT = ["Ngày bán", "Số đơn", "Tiền bán", "Hoàn tiền", "Tiền bán sau hoàn", "Tiền mặt", "Chuyển khoản", "Khách nợ", "Chi từ két", "Chi tiền riêng, chưa gồm tiền công", "Két", "Lệch két"];

export function tepKeToan(d: Pick<K["OwnerPeriodAccounting"], "period" | "days">): { ten: string; chu: string } {
  const dong = d.days.map((x) => [x.sale_date, x.order_count, x.sales_vnd, x.refunds_vnd, x.revenue_vnd, x.cash_vnd, x.transfer_vnd, x.debt_vnd, x.till_vnd, x.own_vnd, KET[x.till_status], x.gap_vnd ?? ""]);
  return { ten: `ke-toan-${d.period.from}-${d.period.to}.csv`, chu: `\uFEFF${[COT, ...dong].map((x) => x.join(";")).join("\r\n")}\r\n` };
}

export function taiTep({ ten, chu }: { ten: string; chu: string }) {
  const url = URL.createObjectURL(new Blob([chu], { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
  a.href = url; a.download = ten; a.click();
  URL.revokeObjectURL(url);
}
