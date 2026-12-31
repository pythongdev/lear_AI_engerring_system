// VDB-19: bữa vừa ăn giữ trên máy để lưu thành bộ món sau khi trả tiền — phiên đóng rồi thì cửa theo dõi không trả lại món.
// Chỉ giữ mã món, mã lựa chọn, số lượng, giờ ăn và mã chấm của phiên; không tên, không tiền. Khoá theo mã bàn trong
// localStorage của chính máy (khuôn cham-sao.ts; khách quét lại mã mở thẻ mới vẫn còn), quá HAN thì xoá.
import { khoaHinh, type DongGui, type DongHien, type Menu } from "@/components/khach/yeu-thich/du-lieu";
import { moTaNgan, tenDong } from "@/components/khach/yeu-thich/the";
import type { components } from "@/lib/api/schema";
import type { TienDoBan } from "@/lib/khach/tien-do-ban";

type DongGia = components["schemas"]["PriceLine"];
/** nhuong: máy vừa gửi lượt, phiên đọc được tiếp theo là bữa của máy dù khác phiên đang giữ. daLuu: đã lưu, không mời nữa. */
export type Bua = { ref: string; luc: number; an: string; lines: DongGui[]; nhuong?: boolean; daLuu?: boolean };

const KHOA = "bua-vua-an";
const HAN = 3 * 60 * 60 * 1000;

export const chuDong = (d: DongHien, menu: Menu) => {
  const moTa = moTaNgan(d, menu);
  return `${tenDong(d, menu)}${moTa ? ` (${moTa})` : ""} ×${d.quantity}`;
};

function gopSuat(ds: NonNullable<DongGui["portions"]>) {
  const ra = new Map<string, NonNullable<DongGui["portions"]>[number]>();
  for (const p of ds) {
    const k = JSON.stringify([p.menu_item_id, p.option_ids]);
    ra.set(k, { ...p, quantity: p.quantity + (ra.get(k)?.quantity ?? 0) });
  }
  return [...ra.values()];
}

// Dòng đã duyệt của phiên → hình dòng gửi, gộp dòng cùng hình giữa các lượt. Một dòng thiếu mã thì bỏ cả bữa: không đoán theo tên.
function dongTuPhien(lines: DongGia[]): DongGui[] {
  const ra = new Map<string, DongGui>();
  for (const l of lines) {
    const ma = (o: DongGia["options"]) => o.map((x) => x.menu_option_id);
    let d: DongGui;
    if (l.menu_combo_id != null) {
      const suat = l.portions ?? [];
      if (!suat.length || suat.some((p) => p.menu_item_id == null)) return [];
      d = { menu_combo_id: l.menu_combo_id, quantity: l.quantity,
        portions: gopSuat(suat.map((p) => ({ menu_item_id: p.menu_item_id!, quantity: p.quantity, option_ids: ma(p.options) }))) };
    } else if (l.menu_item_id != null) d = { menu_item_id: l.menu_item_id, quantity: l.quantity, option_ids: ma(l.options) };
    else return [];
    const k = khoaHinh(d), cu = ra.get(k);
    ra.set(k, cu ? { ...cu, quantity: cu.quantity + d.quantity, ...(d.portions ? { portions: gopSuat([...cu.portions!, ...d.portions]) } : {}) } : d);
  }
  return [...ra.values()];
}

function docTatCa(): Record<string, Bua> {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(KHOA) ?? "{}");
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const luc = Date.now();
    return Object.fromEntries(Object.entries(v as Record<string, Partial<Bua> | null>).filter((e): e is [string, Bua] => {
      const b = e[1];
      return !!b && typeof b.ref === "string" && typeof b.luc === "number" && luc - b.luc < HAN
        && typeof b.an === "string" && !Number.isNaN(Date.parse(b.an)) && Array.isArray(b.lines);
    }));
  } catch { return {}; }
}

export function docBua(ma: string): Bua | null {
  return docTatCa()[ma] ?? null;
}

// Mỗi lần ghi cũng dọn luôn bữa quá hạn của mọi bàn (docTatCa đã bỏ chúng).
export function ghiBua(ma: string, bua: Bua | null) {
  try {
    const ds = docTatCa();
    if (bua) ds[ma] = bua; else delete ds[ma];
    if (Object.keys(ds).length) window.localStorage.setItem(KHOA, JSON.stringify(ds));
    else window.localStorage.removeItem(KHOA);
  } catch { /* máy không cho ghi: không mời lưu, trang vẫn chạy */ }
}

export function choBuaMoi(ma: string) {
  const cu = docBua(ma);
  if (cu) ghiBua(ma, { ...cu, nhuong: true });
}

// Bữa phải giữ sau một lần đọc tiến độ bàn. Phiên đóng: giữ nguyên. Phiên khác mà máy này không gửi lượt: là nhóm khác,
// giữ bữa của mình. Còn lại theo món đã duyệt của phiên — không còn món nào (quầy huỷ, không nhận) thì bỏ.
export function buaSau(cu: Bua | null, data: TienDoBan, luc: number): Bua | null {
  const s = data.session;
  if (!s) return cu;
  if (cu && cu.ref !== s.rating_ref && !cu.nhuong) return cu;
  const lines = dongTuPhien(s.lines ?? []);
  return lines.length ? { ref: s.rating_ref, luc, an: s.rounds[0]?.created_at ?? data.read_at, lines } : null;
}
