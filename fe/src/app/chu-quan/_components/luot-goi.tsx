"use client";

import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { useApi } from "@/lib/api/provider";
import { call } from "@/lib/api/client";
import { useViecTram } from "@/app/quay/san-xuat/du-lieu-me";
import type { Muc } from "./buoc-ban";
import { cauSo, chuLuaChon, cong, gioPhut, gonTheo } from "./dem-ban";
import { demRaLuot, luotConThieu, tenLuot, tongDaLam, type Luot } from "./dem-ra";
import { useGhiDon } from "./don-gap";
import type { BangVanHanh, HangChoChuQuan } from "./du-lieu-van-hanh";
import { choBaoLau, ngayLich, ngayThang } from "./gio-cho";

type Dong = Luot["lines"][number];
type Don = Muc["don"][number];
const gioGui = (moc: string, luc: string) => ngayLich(moc) === ngayLich(luc) ? gioPhut(moc) : `${ngayThang(moc)} ${gioPhut(moc)}`;
const mangVe = (d: Dong) => "is_takeaway" in d && d.is_takeaway === true;
const monCua = (ds: Dong[]) => {
  const het = ds.every(mangVe);
  return ds.map((d) => [d.quantity, d.item_name.toLowerCase(), chuLuaChon(d.options)].filter(Boolean).join(" ") + (!het && mangVe(d) ? " (gói mang về)" : "")).join(" · ");
};
const NhanMangVe = ({ ds }: { ds: Dong[] }) => ds.length > 0 && ds.every(mangVe) ? <span className="vh-badge">Gói mang về</span> : null;
const nhanLuot = (so: number | null | undefined) => so ? <span className="vh-badge">{so === 1 ? "Lượt đầu" : "Gọi thêm"}</span> : null;

// VDB-08 A1 (bản mẫu v4, `hangLuot`): mỗi lượt gọi một dòng trên thẻ bàn. Lượt chưa duyệt đứng trên, có nút ngay tại dòng; lượt đã duyệt nói
// còn thiếu gì. Hai lượt còn thiếu hiện sẵn, phần còn lại sau nút *Hiện chi tiết* của thẻ và luôn nói còn mấy lượt.
const HIEN = 2;
export function CacLuot({ m, luc, mo, duocGhi, dangGhi, duyet, tuChoi, congThu }: {
  m: Muc; luc: string; mo: boolean; duocGhi: boolean; dangGhi: boolean; duyet: (d: Don, ten: string) => void; tuChoi: (d: Don, ten: string) => void;
  congThu?: { bat: (id: number) => boolean; doi: (id: number) => void };
}) {
  const p = m.phien!, con = luotConThieu(p), du = p.rounds.filter((r) => r.status !== "awaiting_counter" && !con.includes(r));
  const hien = mo ? p.rounds.filter((r) => r.status !== "awaiting_counter") : con.slice(0, HIEN), an = mo ? 0 : con.length - hien.length;
  if (!m.don.length && !p.rounds.length) return null;
  return <><ul className="vh-luot" aria-label={`Các lượt gọi của ${m.nhan}`}>
    {m.don.map((d) => {
      const so = p.rounds.find((r) => r.sales_order_id === d.sales_order_id)?.round_no, ten = tenLuot(so, d.sales_order_id), cua = `${ten} của ${m.nhan}`;
      return <li key={d.sales_order_id} className="cho" aria-label={`${cua}, chờ duyệt`}>
        <div className="vh-luot-dau"><b>{ten[0].toUpperCase() + ten.slice(1)}, <time dateTime={d.created_at}>{gioGui(d.created_at, luc)}</time></b>{nhanLuot(so)}<span className="vh-badge warn">◆ Chờ duyệt</span><NhanMangVe ds={d.lines} /><span className="phai">{tien(d.total_vnd)}</span></div>
        <p>{monCua(d.lines)}</p>
        {(duocGhi || congThu) && <div className={`vh-hd ${duocGhi ? "duyet" : "mot"}`}>
          {duocGhi && <Button className="vh-primary" disabled={dangGhi} aria-label={`Duyệt ${cua}`} onClick={() => duyet(d, cua)}>Duyệt</Button>}
          {congThu && <Button variant="outline" className="vh-nut-thu" aria-pressed={congThu.bat(d.sales_order_id)} aria-label={`Cộng thử ${cua}`} onClick={() => congThu.doi(d.sales_order_id)}>Cộng thử</Button>}
          {duocGhi && <Button variant="outline" disabled={dangGhi} aria-label={`Từ chối ${cua}`} onClick={() => tuChoi(d, cua)}>Từ chối</Button>}
        </div>}
      </li>;
    })}
    {hien.map((r) => {
      const thieu = cong(r.items, "missing"), ra = cong(r.items, "served");
      return <li key={r.sales_order_id} aria-label={`Lượt ${r.round_no} của ${m.nhan}`}>
        <div className="vh-luot-dau"><b>Lượt {r.round_no}, <time dateTime={r.created_at}>{gioGui(r.created_at, luc)}</time></b>{nhanLuot(r.round_no)}{r.urgent_since && <span className="vh-badge warn"><Zap aria-hidden="true" />Gấp</span>}<NhanMangVe ds={r.lines} />
          <span className="phai">{thieu ? `còn ${cauSo(r.items, "missing")}` : "✓ đã ra đủ"}</span></div>
        <p>{monCua(r.lines)}</p>
        {thieu > 0 && ra > 0 && <p><b>Còn thiếu:</b> {gonTheo(r.items, "missing")}</p>}
      </li>;
    })}
  </ul>
  {(an > 0 || (!mo && du.length > 0)) && <p className="vh-need-sub">{[an > 0 && `Còn ${an} lượt nữa chưa ra đủ`, du.length > 0 && `${du.length === 1 ? `Lượt ${du[0].round_no}` : `${du.length} lượt`} đã ra đủ`].filter(Boolean).join(" · ")}</p>}</>;
}

/** Đánh dấu và bỏ gấp một lượt của bàn (ADR-158), cùng cách ghi với đơn web ở don-gap.tsx. */
export function useDauGap(bao: (cau: string) => void) {
  const api = useApi();
  const { gui, dangGhi } = useGhiDon();
  const doi = (r: Pick<Luot, "sales_order_id" | "urgent_since">, ten: string) => {
    const duong = { params: { path: { sales_order_id: r.sales_order_id } } };
    bao("");
    void (r.urgent_since ? gui(() => call(api.POST("/orders/{sales_order_id}/urgency/clearing", duong)), () => bao(`Đã bỏ gấp ${ten}.`), bao)
      : gui(() => call(api.POST("/orders/{sales_order_id}/urgency", { ...duong, body: { reason: "staff" } })), () => bao(`Đã đánh dấu gấp ${ten}.`), bao));
  };
  return { doi, dangGhi };
}

const KENH: Record<string, string> = { delivery: "Giao tận nơi", pickup: "Khách đến lấy", phone_preorder: "Đặt qua điện thoại" };
// Đơn web làm việc ở *Đơn đang làm*, nên hàng này chỉ dẫn tới đó. Nhóm ấy đang ẩn thì tới đầu khối.
function toiDon(id: number) {
  const the = document.getElementById(`vh-don-${id}`), dich = the && the.offsetParent !== null ? the : document.getElementById("vh-viec");
  dich?.scrollIntoView?.({ block: "start" }); dich?.focus({ preventScroll: true });
}
// VDB-08 A5 (bản mẫu v4, `veTheoLuot`): hàng chờ chung đúng thứ tự `queue` backend trả, FE không xếp lại. Nút *Đem ra* mở ngăn chọn số của đúng lượt.
export function TheoLuotGoi({ data, hang, muc, luc, duocGhi, demRa, gap, toiThe }: {
  data: BangVanHanh; hang?: HangChoChuQuan; muc: Muc[]; luc: string; duocGhi: boolean; demRa: (phien: number, luot: number) => void;
  gap: ReturnType<typeof useDauGap>; toiThe: (id: string) => void;
}) {
  const viec = useViecTram(duocGhi);
  // Bàn bỏ quên có khách mới: lượt hôm nay đã ở trong `queue`, chỉ các lượt cũ đứng ngoài hàng.
  const trongHang = new Set(data.queue.map((q) => q.sales_order_id));
  const cu = muc.flatMap((m) => { const n = m.cu ? luotConThieu(m.phien!).filter((r) => !trongHang.has(r.sales_order_id)).length : 0; return n ? [{ m, n }] : []; });
  return <>
    {data.queue.length ? <ol className="vh-hang" aria-label="Hàng chờ theo lượt gọi">{data.queue.map((q, i) => {
      const p = data.sessions.find((x) => x.table_session_id === q.table_session_id), r = p?.rounds.find((x) => x.sales_order_id === q.sales_order_id);
      const nhan = muc.find((m) => m.phien && m.phien === p)?.nhan, web = q.table_session_id === null, ten = nhan ? `${tenLuot(q.round_no, q.sales_order_id)} của ${nhan}` : `đơn ${q.sales_order_id}`;
      const don = web ? hang?.active_orders.find((d) => d.sales_order_id === q.sales_order_id) : undefined;
      const xong = r && viec.data ? tongDaLam(demRaLuot(r, viec.data.jobs)) : null;
      const con = r ? `còn ${cauSo(r.items, "missing")}` : don ? don.pending_jobs > 0 ? `bếp còn ${don.pending_jobs} việc` : "bếp đã xong" : "";
      return <li key={q.sales_order_id} aria-label={ten} className={q.urgent_since ? "gap" : undefined}>
        <span className="tt" aria-hidden="true">{i + 1}</span>
        <div className="than"><b>{nhan ? `${nhan}, ${tenLuot(q.round_no, q.sales_order_id)}` : `Đơn ${q.sales_order_id}`}</b>
          <span className="nhom">{q.urgent_since && <span className="vh-badge warn"><Zap aria-hidden="true" />Gấp</span>}{web ? <span className="vh-badge">{KENH[q.channel_code] ?? "Đơn ngoài bàn"}</span> : nhanLuot(q.round_no)}
            {p && p.items.every((x) => x.served === 0) && <span className="vh-badge warn">Bàn chưa có gì</span>}</span>
          <small>{[`Gửi ${gioGui(q.sent_at, luc)}`, `đợi ${choBaoLau(q.sent_at, luc)}`, con, xong ? `bếp xong ${xong}` : ""].filter(Boolean).join(" · ")}</small></div>
        {duocGhi && (web ? <Button variant="outline" aria-label={`Tới đơn ${q.sales_order_id}`} onClick={() => toiDon(q.sales_order_id)}>Tới đơn<ArrowRight aria-hidden="true" /></Button>
          : r && p && <div className="nut">
            <Button variant={xong ? "default" : "outline"} className={xong ? "vh-primary" : undefined} disabled={xong === 0} aria-label={xong === 0 ? `${ten}: chờ bếp` : `Đem ra ${ten}`} onClick={() => demRa(p.table_session_id, r.sales_order_id)}>{xong === 0 ? "Chờ bếp" : "Đem ra"}</Button>
            <Button variant="outline" disabled={gap.dangGhi} aria-label={`${r.urgent_since ? "Bỏ gấp" : "Gấp"} ${ten}`} onClick={() => gap.doi(r, ten)}>{r.urgent_since ? "Bỏ gấp" : "Gấp"}</Button>
          </div>)}
      </li>;
    })}</ol> : <p className="vh-muted">Mọi lượt đã ra đủ.</p>}
    {cu.map(({ m, n }) => <button key={m.k} type="button" className="vh-nhac-cu" onClick={() => toiThe(m.id)}><span><b>Lượt cũ của {m.nhan} không xếp vào hàng</b>
      <small>Còn {n} lượt chưa ra đủ từ {ngayThang(m.cu!)}, chưa đóng. Chạm để tới thẻ</small></span></button>)}
    <p className="vh-note">Khách tới trước đứng trước, nên lượt gọi thêm đứng trước khách tới sau. Đơn gấp luôn đứng đầu. Máy chỉ bày thứ tự, người đứng quầy vẫn chọn.</p>
  </>;
}
