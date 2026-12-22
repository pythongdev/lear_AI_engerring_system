"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { ChevronUp, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import type { DongGui, DongHien, GiaNhom, Menu } from "./du-lieu";
import { DemThanhPhanBo } from "./dem-thanh-phan";
import { MoTaDong, tenDong, tienDong } from "./the";
import { thieuChia, type Chia } from "./chia-nhan";

// chia: dòng combo đang ở chế độ *Chia theo từng cái* (YEUTHICHMOI-07); chưa chia đủ thì dòng chưa đem đi tính giá.
// ten: dòng hết bán của bộ đang sửa mang tên backend trả (ADR-169); dòng ấy chỉ bỏ được, không đổi số, nên tên không cũ.
export type DongDia = { dong: DongGui; available: boolean; chia?: Chia; ten?: DongHien };

export function PhieuBep({ lines, menu, quote, busy, sua, bo, children }: {
  lines: DongDia[]; menu: Menu; quote: GiaNhom; busy: boolean;
  sua: (i: number, quantity: number) => void; bo: (i: number) => void; children: ReactNode;
}) {
  const id = useId();
  const [mo, setMo] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(min-width: 1024px)").matches);
  useEffect(() => {
    const media = window.matchMedia?.("(min-width: 1024px)");
    const change = () => setMo(!!media?.matches);
    media?.addEventListener("change", change);
    return () => media?.removeEventListener("change", change);
  }, []);
  const conBan = lines.filter((d) => d.available);
  // Chỉ dòng còn bán và đã chia đủ nhân mới có trong báo giá (cùng thứ tự với quoteLines của màn dựng).
  const chuaDu = (v: DongDia) => !!thieuChia(v.dong, v.chia, menu);
  const coGia = conBan.filter((v) => !chuaDu(v));
  const gia = (value?: number, dong = false) => quote.error ? "Chưa tính được giá. Hãy thử lại." : quote.isPending || quote.isFetching ? "Đang tính giá…" : value !== undefined ? (dong ? tienDong(value) : tien(value)) : "Chưa tính được giá.";
  return <aside className="yt-kitchen-ticket" aria-label="Phiếu bếp">
    <button type="button" className="yt-ticket-toggle" aria-expanded={mo} aria-controls={id} onClick={() => setMo(!mo)}>
      <span className="yt-ticket-label"><b>Phiếu bếp</b>{lines.length ? `${lines.length} dòng · ${lines.reduce((n, v) => n + v.dong.quantity, 0)} phần` : "Chưa chọn món"}</span>
      <strong className="yt-price" data-chu={!lines.length || (coGia.length === conBan.length && conBan.length > 0 && quote.data?.total_vnd !== undefined && !quote.error && !quote.isFetching) ? undefined : "chu"}>{!lines.length ? "—" : !conBan.length ? "Có món hết bán" : coGia.length < conBan.length ? "Chưa chia đủ nhân" : gia(quote.data?.total_vnd)}</strong><ChevronUp aria-hidden="true" />
    </button>
    <div id={id} className="yt-ticket-details" hidden={!mo}>
      {lines.map((v, i) => {
        const d = v.dong, h = v.ten ?? d, ten = tenDong(h, menu);
        return <section key={i} aria-label={`Dòng ${i + 1}: ${ten}`} className="yt-ticket-line">
          <div className="yt-ticket-row"><h4>{ten}</h4>{v.available && <span className="yt-price">{chuaDu(v) ? "Chia đủ nhân để tính giá" : gia(quote.data?.lines[coGia.indexOf(v)]?.line_total_vnd, true)}</span>}</div>
          <MoTaDong dong={h} menu={menu} />
          {!v.available && <p>Hết bán — bỏ trước khi lưu</p>}
          <div className="yt-ticket-row"><div className="yt-stepper flex items-center">
            <Button type="button" variant="ghost" aria-label={`Giảm số lượng ${ten}`} disabled={busy || !v.available || d.quantity <= 1} onClick={() => sua(i, d.quantity - 1)}><Minus aria-hidden="true" /></Button>
            <output aria-label={`Số lượng ${ten}`}>{d.quantity}</output>
            <Button type="button" variant="ghost" aria-label={`Tăng số lượng ${ten}`} disabled={busy || !v.available || d.quantity >= 99} onClick={() => sua(i, d.quantity + 1)}><Plus aria-hidden="true" /></Button>
          </div><Button type="button" variant="ghost" className="yt-ticket-remove" aria-label={`Bỏ ${ten}`} disabled={busy} onClick={() => bo(i)}><Trash2 aria-hidden="true" /></Button></div>
        </section>;
      })}
      {lines.length > 0 && <DemThanhPhanBo quote={quote} coConBan={coGia.length > 0} coHet={conBan.length < lines.length} />}
    </div>
    {lines.some((d) => !d.available) && conBan.length > 0 && <p className="yt-muted">Giá chỉ gồm các dòng còn bán.</p>}
    {quote.error && conBan.length > 0 && <Button type="button" variant="outline" disabled={busy} onClick={() => void quote.refetch()}>Thử lại giá</Button>}
    {children}
  </aside>;
}
