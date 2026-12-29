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

/** Trạng thái suy từ `service_group`, `session_status` và `missing` (VH3-07); đủ món chỉ khi phiên đã `serving`. */
export function trangThai(p: Phien): TrangThai {
  if (p.session_status === "awaiting_payment") return "thu";
  if (p.service_group === "serving") return p.items.some((i) => i.missing > 0) ? "ra" : p.session_status === "serving" ? "du" : "chua";
  return p.service_group === "waiting" ? "sap" : "chua";
}
const BUOC_CUA: Record<TrangThai, number> = { chua: 0, sap: 2, ra: 2, du: 3, thu: 3, don: 4 };

/** VDB-04 (ADR-188 điểm 5): phiên mở từ trước ngày bán backend trả là bàn bỏ quên; trả mốc mở, không thì null. Phiên chưa có đơn duyệt xét theo
 *  đơn chờ duyệt sớm nhất, chưa có đơn nào thì theo giờ mở phiên (`opened_at`, VDB-08). Món chưa ra của bàn ấy không cộng vào số bếp phải làm; máy chỉ báo, không tự đóng. */
export function moTuTruoc(p: Phien, saleDate: string, don: DonCho[] = []): string | null {
  const ma = new Set(p.tables.map((b) => b.dining_table_id));
  const moc = p.first_ordered_at ?? somNhat(don.filter((d) => d.dining_table_id !== null && ma.has(d.dining_table_id)).map((d) => d.created_at)) ?? p.opened_at;
  return moc && ngayLich(moc) < saleDate ? moc : null;
}
export const chiaBoQuen = (b: Pick<BangVanHanh, "sessions" | "sale_date">) => ({
  nay: b.sessions.filter((p) => !moTuTruoc(p, b.sale_date)), cu: b.sessions.flatMap((p) => { const moc = moTuTruoc(p, b.sale_date); return moc ? [{ phien: p, moc }] : []; }),
});

/** Một thẻ: một phiên (bàn ghép là một thẻ) hoặc một bàn chờ dọn. `doiTu` = mốc việc chờ lâu nhất, null khi không có gì chờ hay chưa biết mốc. */
export type Muc = { k: string; id: string; tt: TrangThai; buoc: number; nhan: string; phien?: Phien; ban?: BanQuan; don: DonCho[]; doiTu: string | null; /** Mốc mở của bàn bỏ quên từ hôm trước. */ cu: string | null };

const somNhat = (moc: (string | null)[]) => moc.filter((x): x is string => x !== null).sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null;
// Mốc backend trả từ VDB-07: lượt chưa duyệt theo giờ gửi, bàn chờ trả tiền theo lần bấm Tính tiền, còn lại theo lượt đã duyệt sớm nhất còn
// thứ chưa ra. Khách đang ăn thì không có mốc; mốc backend trả null thì không đoán.
const doiTuCua = (p: Phien, tt: TrangThai, don: DonCho[]) => somNhat([...don.map((d) => d.created_at),
  tt === "thu" ? p.awaiting_payment_since : p.unserved_since ?? (tt === "sap" ? p.first_ordered_at : null)]);

/** Lượt chưa duyệt của một phiên. Hàng chờ quầy là nguồn chính; bảng bàn bù lượt hàng chờ chưa có (`bu`: hàng chờ lỗi hay đọc trước bảng), và
 *  lượt bảng bàn đã thấy duyệt thì thôi chờ (VDB-08). */
function donCuaPhien(p: Phien, donCho: DonCho[], bu: boolean): DonCho[] {
  const ma = new Set(p.tables.map((b) => b.dining_table_id)), daDuyet = new Set(p.rounds.filter((r) => r.status !== "awaiting_counter").map((r) => r.sales_order_id));
  const co = donCho.filter((d) => d.dining_table_id !== null && ma.has(d.dining_table_id) && !daDuyet.has(d.sales_order_id));
  const them = bu ? p.rounds.filter((r) => r.status === "awaiting_counter" && !co.some((d) => d.sales_order_id === r.sales_order_id)).map((r): DonCho => ({
    sales_order_id: r.sales_order_id, channel_code: "qr_table", dining_table_id: p.tables[0].dining_table_id, created_at: r.created_at,
    customer_phone: null, customer_needed_at: null, total_vnd: r.total_vnd, lines: r.lines, items: r.items })) : [];
  return [...co, ...them].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
}
/** Danh sách thẻ từ ba nguồn của trang; mọi khối dùng chung nên *Làm trước* và thẻ không nói khác nhau. */
export const mucCua = (data: BangVanHanh, hang: HangChoChuQuan | undefined, choDon: BanQuan[]) =>
  mucBan(data.sessions, choDon, hang?.orders ?? [], data.sale_date, { donDep: data.cleaning_tables, bu: !hang || Date.parse(data.read_at) > Date.parse(hang.read_at) });

export function mucBan(phien: Phien[], choDon: BanQuan[], donCho: DonCho[], saleDate: string, { donDep = [], bu = false }: { donDep?: BangVanHanh["cleaning_tables"]; bu?: boolean } = {}): Muc[] {
  const ds: Muc[] = phien.map((p) => {
    const tt = trangThai(p), don = donCuaPhien(p, donCho, bu);
    return { k: `p${p.table_session_id}`, id: `vh-ban-${p.table_session_id}`, tt, buoc: don.length ? 1 : BUOC_CUA[tt], nhan: nhanBan(p), phien: p, don, doiTu: doiTuCua(p, tt, don), cu: moTuTruoc(p, saleDate, don) };
  });
  for (const b of choDon) ds.push({ k: `d${b.dining_table_id}`, id: `vh-ban-don-${b.dining_table_id}`, tt: "don", buoc: BUOC_CUA.don, nhan: tenBanHien(b.label), ban: b, don: [],
    doiTu: donDep.find((x) => x.dining_table_id === b.dining_table_id)?.closed_at ?? null, cu: null });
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
/** Chữ trạng thái: bàn chỉ mới có lượt chưa duyệt thì không phải *Chưa gọi món*. */
export const chuTrangThai = (m: Muc) => m.tt === "chua" && m.don.length ? "Chờ duyệt" : ST[m.tt].chu;
/** Có người đang đợi quán làm gì đó: duyệt đơn, thu tiền, dọn bàn. */
export const doiQuan = (m: Muc) => m.don.length > 0 || m.tt === "thu" || m.tt === "don";
/** Bàn gần trống nhất để xếp khách khi hết bàn: chờ dọn, chờ trả tiền, rồi đủ món. */
const GAN_XONG: Partial<Record<TrangThai, number>> = { don: 0, thu: 1, du: 2 };
export const banGanXong = (ds: Muc[]) => ds.filter((m) => !m.don.length && GAN_XONG[m.tt] !== undefined).sort((a, b) => GAN_XONG[a.tt]! - GAN_XONG[b.tt]!).slice(0, 3);
/** Bảng bàn chỉ đọc lại khi có tín hiệu, hàng chờ kéo đều; lấy `read_at` mới hơn để số phút vẫn chạy khi quán yên. */
export const lucMoi = (a: string, b?: string) => b && Date.parse(b) > Date.parse(a) ? b : a;
