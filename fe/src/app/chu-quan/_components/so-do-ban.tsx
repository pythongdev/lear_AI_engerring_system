"use client";

import { useRef, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { MOC_DO, MOC_VANG, NHOM_SO_DO, ST, demBan, doiQuan, mucBao, nhomSoDo, type Muc } from "./buoc-ban";
import { cauSo } from "./dem-ban";
import { choBaoLau, ngayThang } from "./gio-cho";
import { soBan, tenBanHien } from "./nhan-ban";

// VDB-03 (ADR-188 điểm 1): sơ đồ mọi bàn của quán chia bốn nhóm theo lời chủ repo 2026-12-28 ("gôm những bàn chưa có đơn vào nhóm…"). Dạng *Sơ đồ* của
// Từng bàn và ngăn của nút tròn dùng chung component này; màu và số phút lấy từ chính `mucBao`, `choBaoLau` của thẻ bàn.
export type OBan = { ma: number; label: string; m?: Muc };

function chuO({ ma, m }: OBan): string {
  if (!m) return "trống";
  const dau = m.phien ? Math.min(...m.phien.tables.map((b) => b.dining_table_id)) : ma;
  if (ma !== dau) return `ghép ${soBan(m.phien!.tables.find((b) => b.dining_table_id === dau)!.label)}`;
  if (m.cu) return `từ ${ngayThang(m.cu)}`;
  if (m.don.length) return m.tt === "chua" ? "lượt đầu" : "gọi thêm";
  switch (m.tt) {
    case "ra": return `thiếu ${cauSo(m.phien!.items, "missing", true).split(" · ")[0]}`;
    case "thu": return tien(m.phien!.served_amount_vnd);
    case "du": return "đang ăn";
    case "sap": return "chưa có gì";
    case "don": return "chờ dọn";
    default: return "chưa gọi";
  }
}
export function SoDoBan({ o, luc, khop = () => true, toiThe }: { o: OBan[]; luc: string; khop?: (m: Muc) => boolean; toiThe: (m: Muc) => void }) {
  return <div className="vh-so-do">{NHOM_SO_DO.map((ten, i) => {
    const ds = o.filter((x) => nhomSoDo(x.m) === i);
    return ds.length > 0 && <section key={ten} aria-label={`${ten}, ${ds.length} bàn`}>
      <h4>{ten} <span>{ds.length}</span></h4>
      <ul className="table-map" aria-label={ten}>{ds.map((x) => {
        const { m } = x, chu = chuO(x), so = <strong>{soBan(x.label)}</strong>;
        if (!m) return <li key={x.ma}><div className="table-tile st-trong" role="img" aria-label={`${tenBanHien(x.label)}, trống`}>{so}<span>{chu}</span></div></li>;
        const bao = mucBao(m, luc), doi = doiQuan(m), lau = (m.cu ?? m.doiTu) && choBaoLau((m.cu ?? m.doiTu)!, luc);
        const doc = [tenBanHien(x.label), ST[m.tt].chu, m.don.length > 0 && "có đơn chờ duyệt", chu, lau && `đợi ${lau}`, m.cu ? "mở từ hôm trước, chưa đóng" : bao && `quá ${bao === "do" ? MOC_DO : MOC_VANG} phút`, doi && "đang đợi quán"].filter(Boolean).join(", ");
        return <li key={x.ma}><button type="button" className={`table-tile st-${m.tt}${bao ? ` ${bao}` : ""}${khop(m) ? "" : " mo"}`} aria-label={doc} onClick={() => toiThe(m)}>
          {doi && <i aria-hidden="true">!</i>}{so}<span>{chu}</span>{lau && <small>{lau}</small>}</button></li>;
      })}</ul></section>;
  })}</div>;
}
export function ChuGiaiSoDo() {
  return <p className="vh-legend" aria-label="Chú giải"><span className="vh-doi vang">quá {MOC_VANG} phút</span><span className="vh-doi do">quá {MOC_DO} phút</span><span className="vh-badge">! đợi quán</span></p>;
}
// Nút tròn nổi, chỉ trang Vận hành: kéo tới đâu cũng mở được sơ đồ. Đứng trên thanh điều hướng đáy và trên nút *Mở trò chuyện* (o-chat.tsx).
export function NutSoDo({ o, muc, luc, toiThe }: { o: OBan[]; muc: Muc[]; luc: string; toiThe: (id: string) => void }) {
  const [mo, setMo] = useState(false);
  const dich = useRef<string | null>(null);
  const doi = demBan(muc.filter(doiQuan)), tre = demBan(muc.filter((m) => mucBao(m, luc) === "do"));
  return <>
    <button type="button" className="vh-nut-tron" aria-haspopup="dialog" onClick={() => { dich.current = null; setMo(true); }}
      aria-label={`Mở sơ đồ ${o.length} bàn${doi ? `, ${doi} bàn đang đợi quán` : ""}${tre ? `, ${tre} bàn đợi quá ${MOC_DO} phút` : ""}`}>
      <LayoutGrid aria-hidden="true" /><span>Sơ đồ</span>{(doi > 0 || tre > 0) && <b className={tre ? "tre" : undefined}>{doi || "!"}</b>}</button>
    <NganDay open={mo} onOpenChange={setMo} tieuDe="Sơ đồ bàn" className="trang-van-hanh vh-ngan-so-do"
      // Chạm một ô thì đi tới thẻ sau khi ngăn đã đóng (lúc còn mở, trang bị khoá cuộn); đóng bằng nút hay Esc thì focus về nút tròn.
      onCloseAutoFocus={(e) => { if (dich.current) { e.preventDefault(); toiThe(dich.current); } }}>
      <ChuGiaiSoDo />
      <SoDoBan o={o} luc={luc} toiThe={(m) => { dich.current = m.id; setMo(false); }} />
    </NganDay>
  </>;
}
