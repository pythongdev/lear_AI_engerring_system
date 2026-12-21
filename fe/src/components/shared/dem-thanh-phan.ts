import type { components } from "@/lib/api/schema";

type DongGia = components["schemas"]["PriceLine"];
export type SoThanhPhan = { banh: number; trung: number; gio: number; canh: number; trungTheoLoai: Record<string, number> };

// QR-08: quy giỏ ra số bánh, trứng, giò, bát canh từ chính báo giá backend — món lẻ: quantity × components; combo: mỗi
// suất trong portions (đã đủ số phần × số combo, quantity là số suất giống nhau) × components của suất. Không chép số
// bánh mỗi suất ở FE (shop-facts §4.5: số thành phần trong suất là hằng số của menu, nằm ở database).
// Tên thành phần sinh từ bảng §4.2 của shop-facts: "Bánh cuốn", "Trứng chín|tái|vàng", "Giò", "Canh bánh cuốn".
export function demDong(dong: DongGia): SoThanhPhan {
  const kq: SoThanhPhan = { banh: 0, trung: 0, gio: 0, canh: 0, trungTheoLoai: {} };
  const phan = dong.portions?.length ? dong.portions : [dong];
  for (const p of phan) for (const c of p.components ?? []) {
    const n = p.quantity * c.quantity;
    if (c.component_name === "Bánh cuốn") kq.banh += n;
    else if (c.component_name === "Giò") kq.gio += n;
    else if (c.component_name === "Canh bánh cuốn") kq.canh += n;
    else if (c.component_name.startsWith("Trứng ")) {
      kq.trung += n;
      const loai = c.component_name.slice("Trứng ".length);
      kq.trungTheoLoai[loai] = (kq.trungTheoLoai[loai] ?? 0) + n;
    }
  }
  return kq;
}
export function demGio(lines: DongGia[]): SoThanhPhan {
  return lines.map(demDong).reduce((a, b) => ({
    banh: a.banh + b.banh, trung: a.trung + b.trung, gio: a.gio + b.gio, canh: a.canh + b.canh,
    trungTheoLoai: Object.entries(b.trungTheoLoai).reduce((t, [k, v]) => ({ ...t, [k]: (t[k] ?? 0) + v }), a.trungTheoLoai),
  }), { banh: 0, trung: 0, gio: 0, canh: 0, trungTheoLoai: {} as Record<string, number> });
}
// Câu quy đổi một dòng ("8 bánh cuốn · 2 trứng"), dùng chung cho Xem lại của QR và Món bạn đã đặt của /khach/don (DKL-06).
export const tomTatDem = (d: SoThanhPhan) =>
  ([[d.banh, "bánh cuốn"], [d.trung, "trứng"], [d.gio, "giò"]] as const).filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(" · ") || "Không có bánh, trứng, giò";

// YEUTHICHMOI-05: như demGio nhưng chia tiếp theo lựa chọn đọc từ `options` của chính báo giá — bánh cuốn và trứng theo nhóm
// "Nhân", trứng theo loại (tên thành phần), canh theo nhóm "Rau". Suất không có nhóm ấy vào khoá "" (màn tự đặt chữ).
export type DemChiTiet = SoThanhPhan & { banhTheoNhan: Record<string, number>; trungTheoNhan: Record<string, number>; canhTheoRau: Record<string, number> };
export function demChiTiet(lines: DongGia[]): DemChiTiet {
  const kq: DemChiTiet = { ...demGio(lines), banhTheoNhan: {}, trungTheoNhan: {}, canhTheoRau: {} };
  const cong = (bang: Record<string, number>, k: string, n: number) => { bang[k] = (bang[k] ?? 0) + n; };
  for (const dong of lines) for (const p of dong.portions?.length ? dong.portions : [dong]) {
    const chon = (nhom: string) => p.options.find((o) => o.option_group_name === nhom)?.option_name ?? "";
    for (const c of p.components ?? []) {
      const n = p.quantity * c.quantity;
      if (c.component_name === "Bánh cuốn") cong(kq.banhTheoNhan, chon("Nhân"), n);
      else if (c.component_name === "Canh bánh cuốn") cong(kq.canhTheoRau, chon("Rau"), n);
      else if (c.component_name.startsWith("Trứng ")) cong(kq.trungTheoNhan, chon("Nhân"), n);
    }
  }
  return kq;
}
