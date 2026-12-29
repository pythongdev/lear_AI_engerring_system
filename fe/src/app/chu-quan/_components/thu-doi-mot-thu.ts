// TKY-23 A4: phép thử *đổi một thứ thì lãi ra sao*. Đây là chỗ duy nhất màn chủ quán tính tiền, theo Acceptance của việc: hệ số do backend trả từ lãi của kỳ, kết
// quả không ghi đi đâu và không đứng cạnh số thật như một số thật. Có test ở `tong-ket/thu-doi-mot-thu.test.ts`.
import type { components } from "@/lib/api/schema";

export type HeSo = components["schemas"]["OwnerPeriodWhatIf"];
/** gia: nghìn đồng cộng vào mỗi suất · don, hang: phần trăm · nguoi: số người thêm · thang: triệu đồng thêm vào khoản trả theo tháng. */
export type Doi = { gia: number; don: number; hang: number; nguoi: number; thang: number };
export const KHONG_DOI: Doi = { gia: 0, don: 0, hang: 0, nguoi: 0, thang: 0 };

/** Khoản trả theo tháng bớt được nhiều nhất bấy nhiêu triệu, không xuống dưới 0. */
export const batThang = (h: HeSo) => -Math.min(20, Math.floor((h.monthly_bills_vnd ?? 0) / 1e6));

/** Lãi của `ngayThang` ngày bán và mức hoà vốn một ngày; `hoaVon` null khi bán không đủ tiền nguyên liệu. Đơn thêm bao nhiêu thì nguyên liệu thêm bấy nhiêu. */
export function thuDoi(h: HeSo, d: Doi, ngayThang: number): { lai: number; hoaVon: number | null } {
  const n = h.sale_days, nhip = 1 + d.don / 100;
  const ban = (h.revenue_vnd + h.portions * d.gia * 1000) / n * nhip;
  const hang = h.supplies_vnd / n * nhip * (1 + d.hang / 100);
  const dung = h.fixed_vnd / n + d.nguoi * (h.worker_day_vnd ?? 0) + d.thang * 1e6 / ngayThang;
  return { lai: Math.round((ban - hang - dung) * ngayThang), hoaVon: ban > hang ? Math.round(dung * ban / (ban - hang)) : null };
}
