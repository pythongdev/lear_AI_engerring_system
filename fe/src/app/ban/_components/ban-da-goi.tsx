"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronRight, ClipboardList } from "lucide-react";
import { NganDay } from "@/components/shared/ngan-day";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { demBanh } from "@/app/chu-quan/_components/cot-van-hanh";
import { demGio } from "@/components/shared/dem-thanh-phan";
import { useTheoDoi, type TienDoBan } from "@/lib/khach/tien-do-ban";

type Luot = components["schemas"]["TableProgressRound"];
type DongGia = components["schemas"]["PriceLine"];

const CANH = "Canh bánh cuốn";
const TRANG_THAI: Record<Luot["status"], string> = {
  awaiting_counter: "Chờ quầy duyệt",
  in_kitchen: "Bếp đang làm",
  kitchen_done: "Bếp đã làm xong",
};
const gioVN = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false });
const soDong = (ds: DongGia[], canh: boolean) => ds.filter((d) => (d.item_name === CANH) === canh).reduce((n, d) => n + d.quantity, 0);
const luaChon = (d: DongGia) => d.options.map((o) => o.option_name).join(" · ");

const gio = (moc: string) => gioVN.format(new Date(moc));
const tomTat = (lines: DongGia[]) => lines.map((d) => `${d.item_name}${luaChon(d) ? ` · ${luaChon(d)}` : ""} ×${d.quantity}`).join(", ");
const BUOC = ["Đã gửi", "Quầy duyệt", "Đang ra món", "Đủ món"];

// VDB-09: nhãn một lượt đọc từ items của chính lượt ấy. "cái" đếm bánh, trứng, giò (demBanh, chung phép với màn Vận hành).
function nhanLuot(r: Luot): [string, string] {
  if (r.status === "awaiting_counter") return [r.status, TRANG_THAI[r.status]];
  if (r.items.length && r.items.every((i) => i.missing === 0)) return ["xong", "Đủ món"];
  if (!r.items.some((i) => i.served > 0)) return [r.status, TRANG_THAI[r.status]];
  if (demBanh(r.items, "missing")) return ["in_kitchen", `Đã ra ${demBanh(r.items, "served")}/${demBanh(r.items, "ordered")} cái`];
  const canh = r.items.filter((i) => i.component_name === CANH).reduce((n, i) => n + i.missing, 0);
  return ["in_kitchen", canh ? `Còn ${canh} bát canh` : "Còn món kèm"];
}

// VDB-09: hợp đồng không trả lượt đã bỏ hay bàn đã thu tiền, nên máy nhớ trong lần mở: lượt từng thấy chờ duyệt, và mã phiên.
// Lượt chờ duyệt biến mất khi phiên còn mở là quầy không nhận; phiên biến mất là quầy đã đóng bữa (chỉ cửa thu tiền đóng phiên).
type Nho = { data?: TienDoBan; phien?: string; cho: Luot[]; dong: boolean };
function nhoThem(cu: Nho, data: TienDoBan): Nho {
  const s = data.session;
  if (!s) return { ...cu, data, cho: [], dong: cu.phien !== undefined };
  const truoc = s.rating_ref === cu.phien ? cu.cho.filter((c) => !s.rounds.some((r) => r.created_at === c.created_at)) : [];
  return { data, phien: s.rating_ref, cho: [...truoc, ...s.rounds.filter((r) => r.status === "awaiting_counter")], dong: false };
}

// QR-11 → VDB-09: khối "Bữa này" dưới đầu màn QR (thanh bốn bước, số lượt trước, mỗi lượt một dòng, tiền của server) và ngăn
// hai tab Theo lượt · Tổng món. Đọc GET /qr-codes/{ma}/progress bằng chính useTheoDoi (cùng khoá Query với /theo-doi); gửi lượt
// mới xong PhieuKhach invalidate khoá ấy — không ghi tay cache. Đọc lại lỗi hay mất mạng thì giữ bản cũ kèm mốc đọc.
export function BanDaGoi({ ma, nhanBan }: { ma: string; nhanBan?: string }) {
  const tienDo = useTheoDoi(ma);
  const [mo, setMo] = useState(false);
  const [tab, setTab] = useState<"luot" | "tong">("luot");
  const [nho, setNho] = useState<Nho>({ cho: [], dong: false });
  const data = tienDo.data;
  if (data && data !== nho.data) setNho(nhoThem(nho, data));
  const mat = tienDo.isError || tienDo.fetchStatus === "paused";
  const loi = tienDo.error?.failure;
  const docLai = <button type="button" onClick={() => void tienDo.refetch()}>Đọc lại</button>;
  if (loi?.kind === "rejected" && loi.code === "qr_code_not_current") return <p className="bua-nay bua-nay__loi" role="status">Bạn vui lòng quét lại mã trên bàn.</p>;
  if (!data) return mat ? <div className="bua-nay bua-nay__loi" role="status"><p>Chưa đọc được món bàn đã gọi.</p>{docLai}</div> : null;
  const session = data.session;
  if (!session && !nho.dong) return null;
  const rounds = session?.rounds ?? [];
  const biTuChoi = nho.cho.filter((c) => !rounds.some((r) => r.created_at === c.created_at));
  const banCu = mat && <div className="bua-nay__loi" role="status"><p>Chưa đọc lại được — đang hiện bản đọc lúc {gio(data.read_at)}, có thể đã cũ.</p>{docLai}</div>;
  const baoBo = biTuChoi.map((r) => <p key={r.created_at} className="bua-nay__bo" role="status">Quầy không nhận lượt gửi lúc {gio(r.created_at)}: {tomTat(r.lines)}. Lượt ấy không tính tiền.</p>);
  if (!session || !rounds.length) return <section data-component="BanDaGoi" className="bua-nay" aria-label="Bữa này">
    {banCu}
    {!session ? <p className="bua-nay__cau">Quầy đã đóng bữa này. Cảm ơn bạn đã ăn ở quán.</p> : <>
      <p className="bua-nay__cau">Quầy không nhận lượt gọi của bàn.</p>
      {baoBo}
      <p className="bua-nay__phu">Bạn hỏi nhân viên, hoặc chọn món khác ở dưới. Chưa tính tiền gì.</p>
    </>}
  </section>;
  const tatCa = rounds.flatMap((r) => r.lines);
  // Tiền cả bàn đọc từ server (ADR-102 điểm 3): lines_total_vnd = tổng các lượt quầy đã duyệt, lượt chờ duyệt chưa tính.
  const tong = session.lines_total_vnd;
  const soCho = rounds.filter((r) => r.status === "awaiting_counter").length;
  const daDuyet = rounds.length - soCho;
  const choDuyet = soCho > 0;
  // VDB-09: bàn đứng ở bước sớm nhất còn việc chưa xong — gọi thêm khi đã đủ món thì thanh quay về Quầy duyệt.
  const thieu = session.items.some((i) => i.missing > 0);
  const duMon = daDuyet > 0 && !thieu && !choDuyet;
  const buoc = daDuyet && thieu ? 2 : 1;
  const soBanh = demBanh(session.items, "ordered");
  const phu = [`${rounds.length} lượt`, choDuyet ? `${soCho} chờ` : "", soBanh ? `${demBanh(session.items, "served")}/${soBanh}` : ""];
  const truoc = session.orders_ahead;
  const cau = daDuyet && thieu ? (typeof truoc !== "number" ? null : truoc === 0 ? "Không còn lượt nào gọi trước bạn" : `Còn ${truoc} lượt gọi trước bạn đang chờ món`)
    : duMon ? "Bàn bạn đã nhận đủ món" : "Đang chờ quầy duyệt lượt vừa gửi";
  const soMon = soDong(tatCa, false);
  const soCanh = soDong(tatCa, true);
  const dem = demGio(tatCa);
  const theoMon = [...tatCa.filter((d) => d.item_name !== CANH).reduce((m, d) => m.set(d.item_name, (m.get(d.item_name) ?? 0) + d.quantity), new Map<string, number>())];
  const tieuDe = `${nhanBan ?? "Bàn"} đã gọi`;
  return <section data-component="BanDaGoi" className="bua-nay" aria-label="Bữa này">
    <button type="button" className="ban-da-goi" onClick={() => { setTab("luot"); setMo(true); }}>
      <ClipboardList aria-hidden="true" size={20} />
      <span className="ban-da-goi__chu"><b>{tieuDe} {rounds.length} lượt</b>
        <small>{soMon} món{soCanh ? ` · ${soCanh} bát canh` : ""} · Xem chi tiết</small></span>
      <ChevronRight aria-hidden="true" size={18} />
    </button>
    {banCu}
    <ol className="bua-nay__buoc" aria-label="Món của bạn đang ở đâu">{BUOC.map((ten, i) => {
      const tt = duMon || i < buoc ? "xong" : i === buoc ? "dang" : "cho";
      return <li key={ten} data-trang-thai={tt} aria-current={tt === "dang" ? "step" : undefined}>
        <i aria-hidden="true">{tt === "xong" ? <Check size={16} /> : i + 1}</i><strong>{ten}</strong><small>{phu[i]}</small>{tt === "xong" && <span className="sr-only">đã xong</span>}</li>;
    })}</ol>
    {cau && <p className="bua-nay__cau" role="status">{cau}</p>}
    {daDuyet > 0 && thieu && typeof truoc === "number" && <p className="bua-nay__phu">Chỉ để tham khảo — quán phục vụ theo ai tới trước ăn trước, đôi khi ưu tiên khách vội.</p>}
    {baoBo}
    <ul className="bua-nay__luot" aria-label="Các lượt đã gọi">{[...rounds].reverse().map((r) => {
      const [mau, chu] = nhanLuot(r);
      return <li key={r.round_no}>
        <div className="bua-nay__dau"><b>Lượt {r.round_no}, {gio(r.created_at)}</b><span className="ban-da-goi__nhan" data-trang-thai={mau}>{chu}</span></div>
        <p>{tomTat(r.lines)}</p>
      </li>;
    })}</ul>
    {daDuyet > 0 && <p className="bua-nay__tien"><span>Tạm tính cả bữa</span><b>{tien(tong)}</b></p>}
    {/* Quán chỉ thu món đã ra (shop-facts §6). served_amount_vnd là đúng số quầy thu; khác tạm tính khi còn món chưa ra (T-595). */}
    {daDuyet > 0 && session.served_amount_vnd !== tong && <p className="bua-nay__phu">Quán chỉ thu tiền món đã ra, hiện là <b>{tien(session.served_amount_vnd)}</b>.</p>}
    {(choDuyet || !daDuyet) && <p className="bua-nay__phu">{daDuyet ? "Chưa gồm lượt đang chờ quầy duyệt." : "Tiền hiện sau khi quầy duyệt."}</p>}
    <p className="bua-nay__phu">Muốn bỏ món, đổi bàn hay tính tiền, bạn gọi nhân viên.</p>
    <a className="bua-nay__goi-them" href="#thuc-don">Gọi thêm</a>
    <NganDay open={mo} onOpenChange={setMo} tieuDe={tieuDe} className="khach-menu ban-da-goi-ngan" nhanChan="Tiếp tục"
      chan={<><Button type="button" variant="outline" onClick={() => setMo(false)}>Gọi thêm</Button>
        <Button asChild><Link href={`/ban/${encodeURIComponent(ma)}/theo-doi`}>Theo dõi món</Link></Button></>}>
      <div role="tablist" aria-label="Cách xem" className="ban-da-goi__tabs">
        {([["luot", "Theo lượt"], ["tong", "Tổng món"]] as const).map(([k, ten]) => <button key={k} type="button" role="tab" id={`bdg-tab-${k}`}
          aria-selected={tab === k} aria-controls={`bdg-panel-${k}`} onClick={() => setTab(k)}>{ten}</button>)}
      </div>
      {tab === "luot" ? <div role="tabpanel" id="bdg-panel-luot" aria-labelledby="bdg-tab-luot" className="ban-da-goi__luot">
        {[...rounds].reverse().map((r) => <section key={r.round_no} aria-label={`Lượt ${r.round_no}`} className="ban-da-goi__mot-luot">
          <div className="ban-da-goi__dau-luot"><b>Lượt {r.round_no} · {gio(r.created_at)}</b>
            <span className="ban-da-goi__nhan" data-trang-thai={nhanLuot(r)[0]}>{nhanLuot(r)[1]}</span></div>
          <ul>{r.lines.map((d, i) => <li key={i}><span>{d.item_name}{luaChon(d) && <small> · {luaChon(d)}</small>}</span><span>×{d.quantity}</span></li>)}</ul>
          <p className="ban-da-goi__tien-luot"><span>Tiền lượt</span><b>{tien(r.total_vnd)}</b></p>
        </section>)}
      </div>
      : <div role="tabpanel" id="bdg-panel-tong" aria-labelledby="bdg-tab-tong" className="ban-da-goi__tong">
        <ul className="xem-lai__dem-o ban-da-goi__o">{([[dem.banh, "Bánh cuốn"], [dem.trung, "Trứng"], [dem.gio, "Giò"], [soCanh, "Bát canh"]] as const).map(([n, t]) =>
          <li key={t} aria-label={`${t}: ${n}`}><b>{n}</b><small>{t}</small></li>)}</ul>
        {dem.trung > 0 && <p aria-label="Trứng theo loại">Trứng: {Object.entries(dem.trungTheoLoai).map(([loai, n]) => `${n} ${loai}`).join(" · ")}</p>}
        <table className="ban-da-goi__bang"><caption className="sr-only">Số món theo tên</caption>
          <thead><tr><th scope="col">Món</th><th scope="col">Số lượng</th></tr></thead>
          <tbody>{theoMon.map(([ten, n]) => <tr key={ten}><td>{ten}</td><td>×{n}</td></tr>)}</tbody></table>
        <p className="ban-da-goi__tien-luot"><span>Tạm tính cả bàn</span><b>{tien(tong)}</b></p>
        {choDuyet && <p className="ban-da-goi__ghi-chu">Chưa gồm lượt đang chờ quầy duyệt.</p>}
      </div>}
    </NganDay>
  </section>;
}
