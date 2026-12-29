"use client";
// TKY-05 (ADR-186 điểm 4, 6, 8): khối *Món khách thích*, theo hàm `kMon` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Món nào lên, món nào xuống do backend quyết (`movement`); màn chỉ lọc theo nhãn và viết câu.

import { useState, type ReactNode } from "react";

import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { doiPhanTram, ngayGon, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo } from "./khoi-ngay";

type K = components["schemas"];
type MonKy = K["OwnerPeriodDishes"];
type Mon = K["OwnerPeriodDish"];
const tieuDe = "pt-1 text-sm font-semibold text-muted-foreground";
/** Chuỗi một số lẻ của backend, bỏ ",0" cho dễ đọc. */
const le = (s: string | null) => s === null ? "–" : s.replace(/\.0$/, "").replace(".", ",");
const tenNen = (d: MonKy) => d.period.code === "year" ? "ba tháng đầu năm" : `${ngayGon(d.base.from)} tới ${ngayGon(d.base.to)}`;

/** Hôm nay đang bán dở thì đứng ngoài số mỗi ngày; nói ra để người xem không tự chia lại. */
const chuaXong = (d: MonKy) => d.pace.to === d.period.to ? null : d.pace.sale_days > 0 ? `Số mỗi ngày tính tới ${ngayGon(d.pace.to)}, vì hôm nay chưa bán xong.` : "Kỳ này chưa có ngày nào bán xong nên chưa có số mỗi ngày.";

function doi(m: Mon): string | null {
  switch (m.movement) {
    case "up": case "down": case "flat": return m.change_percent === null ? null : doiPhanTram(m.change_percent);
    case "new": return "mới bán";
    case "stopped": return "đã ngừng bán";
    case "not_sold_before": return "kỳ trước không bán";
    case "no_base": return null;
  }
}

export const useMonKy = (period: MaKyDai, ngay: string | undefined) =>
  useCuaKy<MonKy>("dishes", period, ngay, (api, query) => api.GET("/owner-periods/dishes", { params: { query } }));

export function KhoiMonThich({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useMonKy(period, ngay);
  return <KhoiKy ma="mon" cn="MonKhachThich" ten="Món khách thích" chuKhoi="món khách thích" q={q} ngay={ngay}
    tom={(d) => { const suat = d.combos.find((m) => m.quantity > 0), dau = suat ?? d.items.find((m) => m.quantity > 0); return dau ? `${dau.name} bán nhiều nhất, ${so(dau.quantity)} ${suat ? "suất" : "phần"}` : "Chưa có món nào bán trong kỳ"; }}>
    {(d) => <><BanDuoc d={d} /><LenXuong d={d} /><ThayNgon d={d} /></>}
  </KhoiKy>;
}

function BanDuoc({ d }: { d: MonKy }) {
  const [dang, setDang] = useState<DangXem>("the");
  const nhom = [{ ten: "Suất", ds: d.combos }, { ten: "Từng món, kể cả phần nằm trong suất", ds: d.items }].filter((n) => n.ds.length > 0);
  return <PhanGap id="mon-ban" ma="BanDuoc" ten="Bán được bao nhiêu" tom={d.base.comparable ? `Mỗi ngày, so với ${tenNen(d)}` : "Mỗi ngày bán trong kỳ"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    {nhom.length === 0 ? <p>Chưa có món nào bán trong kỳ.</p> : <ChuyenDangXem nhan="Dạng hiển thị món bán được" dangChon={dang} chon={setDang} />}
    {nhom.length > 0 && chuaXong(d) && <p className="text-sm text-muted-foreground">{chuaXong(d)}</p>}
    {nhom.map((n) => { const max = Math.max(1, ...n.ds.map((m) => m.quantity)); return <div key={n.ten} role="group" aria-label={n.ten}>
      <h4 className={tieuDe}>{n.ten}</h4>
      <ul className={dang === "gon" ? "grid grid-cols-1 gap-x-6" : "divide-y"}>{n.ds.map((m) => dang === "gon"
        ? <li key={m.id} className="flex justify-between gap-3 py-1 text-sm"><span className="min-w-0 [overflow-wrap:anywhere]">{m.name}</span><b>{so(m.quantity)}</b></li>
        : <DongSo key={m.id} ten={m.name} phu={<>{[m.per_sale_day !== null && `${le(m.per_sale_day)} một ngày`, dang === "the" && doi(m)].filter(Boolean).join(", ")}
            {dang === "the" && <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${Math.round(m.quantity * 100 / max)}%` }} />}</>}
            so={<><b>{so(m.quantity)}</b>{dang === "danh-sach" && doi(m) && <span className="block text-sm text-muted-foreground">{doi(m)}</span>}</>} />)}</ul></div>; })}
  </div></PhanGap>;
}

type DongDoi = Mon & { suat: boolean };
function LenXuong({ d }: { d: MonKy }) {
  const ds: DongDoi[] = [...d.combos.map((m) => ({ ...m, suat: true })), ...d.items.map((m) => ({ ...m, suat: false }))];
  const theo = (h: Mon["movement"]) => ds.filter((m) => m.movement === h).sort((a, b) => Math.abs(b.change_percent!) - Math.abs(a.change_percent!));
  const len = theo("up"), xuong = theo("down"), khac = ds.filter((m) => m.movement === "new" || m.movement === "stopped");
  const nam = d.period.code === "year";
  const tom = !d.base.comparable ? "Chưa có kỳ trước để so" : d.pace.sale_days === 0 ? "Chưa có ngày nào bán xong để so" : len.length + xuong.length === 0 ? "Món nào cũng bán đều"
    : [len[0] && `${len[0].name} lên`, xuong[0] && `${xuong[0].name} xuống`].filter(Boolean).join(", ");
  const dong = (m: DongDoi) => <DongSo key={`${m.suat}${m.id}`} ten={m.name} phu={`Từ ${le(m.base_per_sale_day)} ${m.movement === "up" ? "lên" : "xuống"} ${le(m.per_sale_day)} ${m.suat ? "suất" : "phần"} một ngày`}
    so={<b>{m.change_percent! > 0 ? "+" : "−"}{Math.abs(m.change_percent!)}%</b>} />;
  const nhom = (ten: string, con: ReactNode[]) => con.length > 0 && <div><h4 className={tieuDe}>{ten}</h4><ul aria-label={ten} className="divide-y">{con}</ul></div>;
  return <PhanGap id="mon-doi" ma="LenXuong" ten="Món đang lên, đang xuống" tom={tom}><div className="space-y-2 px-3 pb-3 tabular-nums">
    {!d.base.comparable && <p>{nam ? "Cần bán hết tháng 3 và có số từ đầu năm mới biết món nào lên, món nào xuống." : "Cần thêm một kỳ nữa mới biết món nào lên, món nào xuống."}</p>}
    {chuaXong(d) && <p>{chuaXong(d)}</p>}
    {nhom("Đang lên", len.map(dong))}{nhom("Đang xuống", xuong.map(dong))}
    {nhom("Mới bán, đã ngừng", khac.map((m) => <DongSo key={`${m.suat}${m.id}`} ten={m.name} so={doi(m)} />))}
    {khac.length > 0 && <p className="text-sm text-muted-foreground">Món mới bán hay đã ngừng thì không so phần trăm, vì một trong hai kỳ chỉ có món ấy vài ngày.</p>}
    {d.base.comparable && d.pace.sale_days > 0 && <p className="text-sm text-muted-foreground">{len.length + xuong.length > 0 ? `Chỉ kể món đổi từ ${d.movement_percent}% mỗi ngày bán so với ${tenNen(d)}.` : `Không món nào đổi tới ${d.movement_percent}% mỗi ngày bán so với ${tenNen(d)}.`}</p>}
  </div></PhanGap>;
}

function ThayNgon({ d }: { d: MonKy }) {
  return <PhanGap id="mon-ngon" ma="ThayNgon" ten="Dấu hiệu khách thấy ngon" tom={d.likes.length > 0 ? "Lưu món yêu thích và gọi thêm trong bữa" : "Chưa có khách lưu món hay gọi thêm"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    {d.likes.length === 0 ? <p>Chưa có tài khoản khách nào lưu món, và chưa bàn nào gọi lại một món ở lần gọi sau.</p>
      : <ul aria-label="Dấu hiệu khách thấy ngon" className="divide-y">{d.likes.map((m) => <DongSo key={`${m.kind}${m.id}`} ten={m.name}
        phu={m.reorder_percent === null ? "Chưa bàn nào gọi món này trong kỳ" : `${m.reorder_percent}% bàn gọi thêm lần nữa, ${so(m.reordered_sessions)} trên ${so(m.sessions)} bàn`}
        so={<><b>{so(m.saved_accounts)}</b><span className="block text-sm text-muted-foreground">khách đang lưu</span></>} />)}</ul>}
    <p className="text-sm text-muted-foreground">Khách chỉ chấm sao cho cả bữa, không chấm từng món. Hai dấu hiệu này là cách đo gần nhất. Số khách đang lưu là số của lúc này, không theo kỳ.</p>
  </div></PhanGap>;
}
