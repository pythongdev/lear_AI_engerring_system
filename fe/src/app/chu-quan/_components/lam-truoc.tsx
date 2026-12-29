"use client";

import { ArrowRight, Lightbulb } from "lucide-react";
import { useViecTram, type ViecTram } from "@/app/quay/san-xuat/du-lieu-me";
import { lucMoi, mucCua, type Muc } from "./buoc-ban";
import { cauSo } from "./dem-ban";
import { demRaLuot, tenLuot, tongDaLam } from "./dem-ra";
import { useBanQuan, type BangVanHanh, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { choBaoLau, ngayLich } from "./gio-cho";

export type ViecTruoc = { m: Muc; viec: string; /** Mốc bắt đầu đợi, null khi dữ liệu không có. */ tu: string | null; /** false: chỉ báo, chưa có gì để bấm. */ bam: boolean };
/** VDB-08 A4 (ADR-188 điểm 2, bản mẫu `lamTruoc`): một việc nên làm trước. Đem ra lấy lượt đầu `queue` có món bếp đã xong, đếm theo đúng lượt ấy; so với
 *  duyệt, thu, dọn thì ai đợi lâu hơn đứng trước, riêng lượt gấp đứng đầu. Bàn bỏ quên chỉ bỏ qua việc cũ: khách mới ngồi vào đó gửi món hôm nay thì vẫn
 *  tính, vì `queue` đã xếp lượt ấy. Bỏ qua đơn web vì đơn xong mà khách chưa tới lấy sẽ chiếm chỗ mãi. `viec` undefined là chưa đọc được việc của bếp. */
export function lamTruoc(muc: Muc[], queue: BangVanHanh["queue"], viec: ViecTram[] | undefined, saleDate: string): ViecTruoc | null {
  const ds: (ViecTruoc & { gap: boolean })[] = [];
  for (const m of muc) {
    const d = m.don.find((x) => !m.cu || ngayLich(x.created_at) >= saleDate);
    if (d) ds.push({ m, viec: `duyệt ${tenLuot(m.phien?.rounds.find((r) => r.sales_order_id === d.sales_order_id)?.round_no, d.sales_order_id)}${d.items.length ? `, ${cauSo(d.items, "ordered")}` : ""}`, tu: d.created_at, bam: true, gap: false });
    if (m.cu) continue;
    if (m.tt === "thu") ds.push({ m, viec: "thu tiền", tu: m.phien!.awaiting_payment_since, bam: true, gap: false });
    if (m.tt === "don") ds.push({ m, viec: "dọn bàn", tu: m.doiTu, bam: true, gap: false });
  }
  const hang = queue.flatMap((q) => {
    const m = muc.find((x) => x.phien && x.phien.table_session_id === q.table_session_id), r = m?.phien!.rounds.find((x) => x.sales_order_id === q.sales_order_id);
    return m && r ? [{ q, m, r, ten: tenLuot(q.round_no, q.sales_order_id), so: tongDaLam(demRaLuot(r, viec)) }] : [];
  });
  const dau = hang.find((x) => x.so > 0);
  if (dau) ds.push({ m: dau.m, viec: `đem ra ${dau.so} cái của ${dau.ten}`, tu: dau.q.sent_at, bam: true, gap: dau.q.urgent_since !== null });
  const moc = (x: ViecTruoc) => x.tu ? Date.parse(x.tu) : Infinity;
  const nhat = ds.sort((a, b) => Number(b.gap) - Number(a.gap) || (moc(a) === moc(b) ? 0 : moc(a) - moc(b)))[0];
  if (nhat) return nhat;
  return hang[0] ? { m: hang[0].m, viec: viec ? `${hang[0].ten} chờ bếp, còn ${cauSo(hang[0].r.items, "missing")}` : `${hang[0].ten}, chưa đọc được bếp xong mấy cái`, tu: hang[0].q.sent_at, bam: false } : null;
}

/** Chỉ dựng cho người bấm được việc của bàn (chủ quán, người đứng quầy): người chỉ xem không đọc được việc của bếp và cũng không có việc để làm. */
export function DongLamTruoc({ data, hang, toiThe }: { data: BangVanHanh; hang?: HangChoChuQuan; toiThe: (id: string) => void }) {
  const ban = useBanQuan(), viec = useViecTram();
  const luc = lucMoi(data.read_at, hang?.read_at);
  const x = lamTruoc(mucCua(data, hang, ban.data?.tables.filter((b) => b.state === "needs_cleaning") ?? []), data.queue, viec.data?.jobs, data.sale_date);
  // Chưa đọc được bàn chờ dọn thì không nói là hết việc.
  if (!x) return <p className="vh-lam-truoc het" role="status">{ban.data ? "Không bàn nào đang chờ quán." : ban.isError ? "Chưa đọc được bàn chờ dọn, nên chưa biết còn việc không." : "Đang xem bàn nào nên làm trước…"}</p>;
  return <button type="button" className={`vh-lam-truoc${x.bam ? "" : " cho"}`} onClick={() => toiThe(x.m.id)}>
    <Lightbulb aria-hidden="true" /><span><b>{x.bam ? "Làm trước" : "Đầu hàng chờ"}: {x.m.nhan}</b><small>{x.viec}{x.tu && `, đã đợi ${choBaoLau(x.tu, luc)}`}</small></span><ArrowRight aria-hidden="true" /></button>;
}
