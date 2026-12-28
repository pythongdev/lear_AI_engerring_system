// Ánh xạ theo tên đã chụp — suy ra của Claude 2026-10-21, chờ chủ repo.
import type { components } from "@/lib/api/schema";

export type ThuVanHanh = components["schemas"]["ServiceBoardItem"];
export const tenCot = ["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Canh", "Khác"] as const;
export type CotVanHanh = typeof tenCot[number];

export function cotVanHanh(thu: Pick<ThuVanHanh, "component_name" | "options">): { cot: CotVanHanh; dong: string } {
  if (thu.component_name === "Bánh cuốn") {
    const nhan = thu.options.find((o) => o.option_group_name === "Nhân")?.option_name;
    if (nhan === "Thịt") return { cot: "Thịt", dong: "" };
    if (nhan === "Mộc nhĩ" || nhan === "Thịt + mộc nhĩ") return { cot: "Mộc nhĩ", dong: "" };
    if (nhan === "Chay") return { cot: "Chay", dong: "" };
    // VDB-01: nhân thực đơn mới thêm mà màn chưa biết vẫn hiện đủ tên ở *Khác*, không rơi thành *bánh cuốn* trống tên.
    if (nhan) return { cot: "Khác", dong: `${thu.component_name} ${nhan}` };
  }
  if (thu.component_name.startsWith("Trứng ")) return { cot: "Trứng", dong: thu.component_name.slice(6).toLowerCase() };
  if (thu.component_name === "Canh bánh cuốn") return { cot: "Canh", dong: "" };
  return { cot: "Khác", dong: thu.component_name };
}
// Tên một thứ theo cột (Thịt, Trứng tái, Giò…) + " nhiều" khi nhiều nhân; dùng ở ngăn đem ra và ngăn bắt đầu phục vụ.
export function tenThu(item: ThuVanHanh) {
  const { cot, dong } = cotVanHanh(item);
  return (cot === "Khác" ? dong : cot === "Trứng" ? `Trứng ${dong}` : cot) + (item.extra_filling ? " nhiều" : "");
}
// VDB-01: số *đã ra · đã đặt · còn thiếu* đếm bánh, trứng, giò; canh và nước chấm là dòng phụ, không cộng chung. Trang Vận hành và
// điện thoại khách dùng chung phép này để hai nơi cùng một số.
type SoDem = "ordered" | "served" | "missing";
export const laBanh = (t: Pick<ThuVanHanh, "component_name">) => t.component_name === "Bánh cuốn" || t.component_name === "Giò" || t.component_name.startsWith("Trứng ");
export const demBanh = (items: ThuVanHanh[], f: SoDem) => items.reduce((n, i) => n + (laBanh(i) ? i[f] : 0), 0);
/** Bánh có nhân chưa có cột riêng (rơi vào *Khác*). */
export const banhNhanLa = (items: ThuVanHanh[]) => items.filter((i) => i.component_name === "Bánh cuốn" && cotVanHanh(i).cot === "Khác");
