"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, ClipboardList } from "lucide-react";
import { NganDay } from "@/components/shared/ngan-day";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";
import { demGio } from "@/components/shared/dem-thanh-phan";
import { useTheoDoi } from "@/lib/khach/tien-do-ban";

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

// QR-11: thẻ "Bàn N đã gọi" dưới đầu màn QR và ngăn hai tab Theo lượt · Tổng món. Đọc rounds của GET /qr-codes/{ma}/progress
// bằng chính useTheoDoi (cùng khoá Query với /theo-doi); gửi lượt mới xong PhieuKhach invalidate khoá ấy — không ghi tay cache.
// Đọc lại lỗi thì giữ số cũ (data của Query) và báo số có thể đã cũ. Phiên chưa có lượt thì ẩn.
export function BanDaGoi({ ma, nhanBan }: { ma: string; nhanBan?: string }) {
  const tienDo = useTheoDoi(ma);
  const [mo, setMo] = useState(false);
  const [tab, setTab] = useState<"luot" | "tong">("luot");
  const rounds = tienDo.data?.session?.rounds ?? [];
  if (!rounds.length) return null;
  const tatCa = rounds.flatMap((r) => r.lines);
  // Tiền cả bàn đọc từ server (ADR-102 điểm 3): lines_total_vnd = tổng các lượt quầy đã duyệt, lượt chờ duyệt chưa tính.
  const tong = tienDo.data!.session!.lines_total_vnd;
  const choDuyet = rounds.some((r) => r.status === "awaiting_counter");
  const soMon = soDong(tatCa, false);
  const soCanh = soDong(tatCa, true);
  const dem = demGio(tatCa);
  const theoMon = [...tatCa.filter((d) => d.item_name !== CANH).reduce((m, d) => m.set(d.item_name, (m.get(d.item_name) ?? 0) + d.quantity), new Map<string, number>())];
  const tieuDe = `${nhanBan ?? "Bàn"} đã gọi`;
  return <>
    <button type="button" data-component="BanDaGoi" className="ban-da-goi" onClick={() => { setTab("luot"); setMo(true); }}>
      <ClipboardList aria-hidden="true" size={20} />
      <span className="ban-da-goi__chu"><b>{tieuDe} {rounds.length} lượt</b>
        <small>{soMon} món{soCanh ? ` · ${soCanh} bát canh` : ""} · {tien(tong)}{choDuyet ? " đã duyệt" : ""}</small></span>
      <ChevronRight aria-hidden="true" size={18} />
    </button>
    {tienDo.isError && <p className="ban-da-goi__loi" role="status">Chưa đọc lại được các lượt đã gọi — số trên có thể đã cũ.</p>}
    <NganDay open={mo} onOpenChange={setMo} tieuDe={tieuDe} className="khach-menu ban-da-goi-ngan" nhanChan="Tiếp tục"
      chan={<><Button type="button" variant="outline" onClick={() => setMo(false)}>Gọi thêm</Button>
        <Button asChild><Link href={`/ban/${encodeURIComponent(ma)}/theo-doi`}>Theo dõi món</Link></Button></>}>
      <div role="tablist" aria-label="Cách xem" className="ban-da-goi__tabs">
        {([["luot", "Theo lượt"], ["tong", "Tổng món"]] as const).map(([k, ten]) => <button key={k} type="button" role="tab" id={`bdg-tab-${k}`}
          aria-selected={tab === k} aria-controls={`bdg-panel-${k}`} onClick={() => setTab(k)}>{ten}</button>)}
      </div>
      {tab === "luot" ? <div role="tabpanel" id="bdg-panel-luot" aria-labelledby="bdg-tab-luot" className="ban-da-goi__luot">
        {[...rounds].reverse().map((r) => <section key={r.round_no} aria-label={`Lượt ${r.round_no}`} className="ban-da-goi__mot-luot">
          <div className="ban-da-goi__dau-luot"><b>Lượt {r.round_no} · {gioVN.format(new Date(r.created_at))}</b>
            <span className="ban-da-goi__nhan" data-trang-thai={r.status}>{TRANG_THAI[r.status]}</span></div>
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
  </>;
}
