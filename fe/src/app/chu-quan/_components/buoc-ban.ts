// VDB-02 (ADR-188 điểm 1, 4): một bàn đứng ở bước **sớm nhất còn việc chưa xong** của năm bước. Bước là phép suy từ dữ liệu backend trả,
// không cất đâu cả. Thẻ, Danh sách, Gọn, Sơ đồ và nút tròn (VDB-03) dùng chung các hàm này để không nơi nào nói khác nơi nào.
import type { BangVanHanh, BanQuan, HangChoChuQuan } from "./du-lieu-van-hanh";
import { ngayLich, phutTu } from "./gio-cho";
import { nhanBan, tenBanHien } from "./nhan-ban";

type Phien = BangVanHanh["sessions"][number];
type DonCho = HangChoChuQuan["orders"][number];
export type TrangThai = "ra" | "du" | "thu" | "sap" | "don" | "chua";
export const ST: Record<TrangThai, { chu: string; hinh: string }> = {
  ra: { chu: "Đang ra món", hinh: "●" }, du: { chu: "Đủ món", hinh: "✓" }, thu: { chu: "Chờ thanh toán", hinh: "₫" },
  sap: { chu: "Sắp phục vụ", hinh: "◆" }, don: { chu: "Chờ dọn", hinh: "△" }, chua: { chu: "Chưa gọi món", hinh: "◌" },
};
export const BUOC = ["Gọi món", "Duyệt đơn", "Ra món", "Thu tiền", "Dọn bàn"] as const;

/** Trạng thái suy từ `service_group`, `session_status` và `missing` (VH3-07); đủ món chỉ khi phiên đã `serving`, như `phienCanThu`. */
export function trangThai(p: Phien): TrangThai {
  if (p.session_status === "awaiting_payment") return "thu";
  if (p.service_group === "serving") return p.items.some((i) => i.missing > 0) ? "ra" : p.session_status === "serving" ? "du" : "chua";
  return p.service_group === "waiting" ? "sap" : "chua";
}
const BUOC_CUA: Record<TrangThai, number> = { chua: 0, sap: 2, ra: 2, du: 3, thu: 3, don: 4 };

/** VDB-04 (ADR-188 điểm 5): phiên mở từ trước ngày bán backend trả là bàn bỏ quên; trả mốc mở, không thì null. Phiên chưa có đơn duyệt xét theo
 *  đơn chờ duyệt sớm nhất. Món chưa ra của bàn ấy không cộng vào số bếp phải làm; máy chỉ báo, không tự đóng. */
export function moTuTruoc(p: Phien, saleDate: string, don: DonCho[] = []): string | null {
  const ma = new Set(p.tables.map((b) => b.dining_table_id));
  const moc = p.first_ordered_at ?? somNhat(don.filter((d) => d.dining_table_id !== null && ma.has(d.dining_table_id)).map((d) => d.created_at));
  return moc && ngayLich(moc) < saleDate ? moc : null;
}
export const chiaBoQuen = (b: Pick<BangVanHanh, "sessions" | "sale_date">) => ({
  nay: b.sessions.filter((p) => !moTuTruoc(p, b.sale_date)), cu: b.sessions.flatMap((p) => { const moc = moTuTruoc(p, b.sale_date); return moc ? [{ phien: p, moc }] : []; }),
});

/** Một thẻ: một phiên (bàn ghép là một thẻ) hoặc một bàn chờ dọn. `doiTu` = mốc việc chờ lâu nhất, null khi không có gì chờ hay chưa biết mốc. */
export type Muc = { k: string; id: string; tt: TrangThai; buoc: number; nhan: string; phien?: Phien; ban?: BanQuan; don: DonCho[]; doiTu: string | null; /** Mốc mở của bàn bỏ quên từ hôm trước. */ cu: string | null };

const somNhat = (moc: (string | null)[]) => moc.filter((x): x is string => x !== null).sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null;
// Mốc có trong dữ liệu đang trả: giờ gửi lượt chờ duyệt, và giờ gọi của bàn chưa ra món nào. Bàn đã ra một phần thì `first_ordered_at` là
// giờ lượt đầu, có khi lượt ấy đã ra đủ; bàn chờ trả tiền và chờ dọn không có mốc. Cả ba để null, không đoán; VDB-07 trả thêm.
const doiTuCua = (p: Phien, tt: TrangThai, don: DonCho[]) => somNhat([...don.map((d) => d.created_at), tt === "sap" ? p.first_ordered_at : null]);

export function mucBan(phien: Phien[], choDon: BanQuan[], donCho: DonCho[], saleDate: string): Muc[] {
  const ds: Muc[] = phien.map((p) => {
    const ma = new Set(p.tables.map((b) => b.dining_table_id)), tt = trangThai(p);
    const don = donCho.filter((d) => d.dining_table_id !== null && ma.has(d.dining_table_id));
    return { k: `p${p.table_session_id}`, id: `vh-ban-${p.table_session_id}`, tt, buoc: don.length ? 1 : BUOC_CUA[tt], nhan: nhanBan(p), phien: p, don, doiTu: doiTuCua(p, tt, don), cu: moTuTruoc(p, saleDate, don) };
  });
  for (const b of choDon) ds.push({ k: `d${b.dining_table_id}`, id: `vh-ban-don-${b.dining_table_id}`, tt: "don", buoc: BUOC_CUA.don, nhan: tenBanHien(b.label), ban: b, don: [], doiTu: null, cu: null });
  const ma = (m: Muc) => m.phien ? Math.min(...m.phien.tables.map((b) => b.dining_table_id)) : m.ban!.dining_table_id;
  // Trong nhóm: chờ lâu hơn đứng trên; chưa có mốc chờ thì lấy giờ gọi, rồi mã bàn; bàn bỏ quên đứng cuối nhóm. Cộng thử không vào khoá xếp nên thẻ không nhảy.
  const moc = (m: Muc) => { const t = m.doiTu ?? m.phien?.first_ordered_at; return t ? Date.parse(t) : Number.MAX_SAFE_INTEGER; };
  return ds.sort((a, b) => a.buoc - b.buoc || Number(!!a.cu) - Number(!!b.cu) || moc(a) - moc(b) || ma(a) - ma(b));
}
/** Đếm bàn chứ không đếm thẻ: bàn ghép hai mã là hai bàn. */
export const demBan = (ds: Muc[]) => ds.reduce((n, m) => n + (m.phien?.tables.length ?? 1), 0);

// Chủ repo 2026-12-28: "nếu quá 7 phút báo vang qua 15 phut báo đỏ". Đúng 7 và đúng 15 phút chưa sang mức sau, nên so mili giây.
export const MOC_VANG = 7, MOC_DO = 15;
export type MucBao = "vang" | "do" | null;
export function mucBao(m: Pick<Muc, "doiTu" | "cu">, luc: string): MucBao {
  if (m.cu) return "do";
  if (!m.doiTu) return null;
  const ms = Date.parse(luc) - Date.parse(m.doiTu);
  return ms > MOC_DO * 60_000 ? "do" : ms > MOC_VANG * 60_000 ? "vang" : null;
}
export const phutDoi = (m: Pick<Muc, "doiTu">, luc: string) => m.doiTu ? phutTu(m.doiTu, luc) : null;
// VDB-03: bốn nhóm của sơ đồ (chủ repo 2026-12-28). *Phục vụ xong* gồm bàn đã ra đủ món, chờ trả tiền và chờ dọn; bàn trống vào *Chưa có đơn*.
export const NHOM_SO_DO = ["Chưa có đơn", "Chờ duyệt", "Đang phục vụ", "Phục vụ xong"] as const;
export const nhomSoDo = (m?: Muc) => m ? Math.min(m.buoc, 3) : 0;
/** Có người đang đợi quán làm gì đó: duyệt đơn, thu tiền, dọn bàn. */
export const doiQuan = (m: Muc) => m.don.length > 0 || m.tt === "thu" || m.tt === "don";
/** Bàn gần trống nhất để xếp khách khi hết bàn: chờ dọn, chờ trả tiền, rồi đủ món. */
const GAN_XONG: Partial<Record<TrangThai, number>> = { don: 0, thu: 1, du: 2 };
export const banGanXong = (ds: Muc[]) => ds.filter((m) => !m.don.length && GAN_XONG[m.tt] !== undefined).sort((a, b) => GAN_XONG[a.tt]! - GAN_XONG[b.tt]!).slice(0, 3);
/** Bảng bàn chỉ đọc lại khi có tín hiệu, hàng chờ kéo đều; lấy `read_at` mới hơn để số phút vẫn chạy khi quán yên. */
export const lucMoi = (a: string, b?: string) => b && Date.parse(b) > Date.parse(a) ? b : a;
