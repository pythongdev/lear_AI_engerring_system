"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { NganDay } from "@/components/shared/ngan-day";
import { useApi } from "@/lib/api/provider";
import { call, type ApiFailure } from "@/lib/api/client";
import { loiMe, khoaViecTram, useViecTram, type ViecTram } from "@/app/quay/san-xuat/du-lieu-me";
import { loiRaBan } from "@/app/quay/san-xuat/du-lieu-ra-ban";
import { tenThu, type ThuVanHanh } from "./cot-van-hanh";
import { demGon } from "./dem-ban";
import { khoaSanXuatVanHanh, loiVanHanh, useBangSanXuat, type BangSanXuat, type BangVanHanh } from "./du-lieu-van-hanh";
import { nhanBan, veThe } from "./nhan-ban";

type Phien = BangVanHanh["sessions"][number];
export type Luot = Phien["rounds"][number];
// VH3-04 (ADR-176; chủ repo 2026-12-22): đem ra **một lệnh cho cả bàn**. Phần bếp làm xong chưa đem ra của một thứ = nhỏ nhất của `made`
// qua mọi trạm khớp khoá gom (một thứ có thể qua hai trạm); số chọn dừng ở đó. VDB-08: thêm đem ra **đúng một lượt** bằng `sales_order_id`;
// số đã làm của riêng lượt đếm từ GET /counter/station-jobs vì bảng sản xuất gộp theo bàn. Bàn ghép ghi theo từng lượt.
type HangRa = Pick<BangSanXuat["rows"][number], "station_code" | "menu_component_id" | "filling_option_ids" | "made">;
export type DemRaThu = { item: ThuVanHanh; hang: HangRa[]; daLam: number };
const khop = (h: Pick<HangRa, "menu_component_id" | "filling_option_ids">, i: Pick<ThuVanHanh, "menu_component_id" | "filling_option_ids">) =>
  h.menu_component_id === i.menu_component_id && h.filling_option_ids.length === i.filling_option_ids.length && h.filling_option_ids.every((id, k) => id === i.filling_option_ids[k]);
const ghepSo = (items: ThuVanHanh[], ds: HangRa[]): DemRaThu[] => items.filter((i) => i.missing > 0).map((item) => {
  const hang = ds.filter((h) => khop(h, item));
  return { item, hang, daLam: hang.length ? Math.min(item.missing, ...hang.map((h) => h.made)) : 0 };
});
export function demRaCua(p: Phien, bangSX?: BangSanXuat): DemRaThu[] {
  const ma = new Set(p.tables.map((b) => b.dining_table_id));
  return ghepSo(p.items, (bangSX?.rows ?? []).flatMap((h) => {
    const phan = h.parts.filter((x) => x.dining_table_id !== null && ma.has(x.dining_table_id));
    return phan.length ? [{ ...h, made: phan.reduce((n, x) => n + x.made, 0) }] : [];
  }));
}
export function demRaLuot(l: Luot, viec: ViecTram[] = []): DemRaThu[] {
  const ds: HangRa[] = [];
  for (const v of viec) {
    if (v.sales_order_id !== l.sales_order_id || v.order_status === "cancelled" || v.status === "discarded") continue;
    let h = ds.find((x) => x.station_code === v.station_code && khop(x, v));
    if (!h) ds.push(h = { station_code: v.station_code, menu_component_id: v.menu_component_id, filling_option_ids: v.filling_option_ids, made: 0 });
    if (v.status === "made") h.made += 1;
  }
  return ghepSo(l.items, ds);
}
export const tongDaLam = (ds: DemRaThu[]) => ds.reduce((n, d) => n + d.daLam, 0);
export const gonDem = (ds: { item: ThuVanHanh; so: number }[]) => demGon(ds.filter((d) => d.so > 0).map((d) => ({ ...d.item, ordered: d.so })));
/** Lượt đã duyệt còn thứ chưa ra, theo thứ tự gửi. */
export const luotConThieu = (p: Phien) => p.rounds.filter((r) => r.status !== "awaiting_counter" && r.items.some((i) => i.missing > 0));
export const tenLuot = (so: number | null | undefined, ma: number) => so ? `lượt ${so}` : `đơn ${ma}`;

// Một lần bấm một lệnh; chặn bấm lặp bằng `chot`, mất phản hồi không gửi lại ngầm; xong chỉ invalidate rồi đọc lại (ADR-102).
export function useGuiDemRa() {
  const api = useApi();
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  async function gui(p: Phien, luot: Luot | null, ds: { item: ThuVanHanh; hang: HangRa[]; so: number }[]): Promise<{ ok: true; cau: string } | { ok: false; loi: string }> {
    if (chot.current) return { ok: false, loi: "" };
    chot.current = true; setDangGhi(true);
    try {
      const co = ds.filter((d) => d.so > 0);
      const noi = luot ? { sales_order_id: luot.sales_order_id } : { dining_table_id: p.tables[0].dining_table_id };
      const r = await call(api.POST("/served-marks", { body: { ...noi,
        items: co.flatMap((d) => d.hang.map((h) => ({ station_code: h.station_code, menu_component_id: h.menu_component_id, filling_option_ids: h.filling_option_ids, quantity: d.so }))) } }));
      const docLai = () => Promise.allSettled([["service-board"], khoaSanXuatVanHanh, khoaViecTram].map((queryKey) => qc.invalidateQueries({ queryKey })));
      if (r.ok) { void docLai(); return { ok: true, cau: `Đã ghi đem ra ${co.reduce((n, d) => n + d.so, 0)} cái cho ${nhanBan(p)}${luot ? `, ${tenLuot(luot.round_no, luot.sales_order_id)}` : ""}: ${gonDem(co)}.` }; }
      if (r.failure.kind === "rejected" && (r.failure.code === "served_quantity_exceeds_made" || r.failure.code.endsWith("_not_found"))) void docLai();
      return { ok: false, loi: loiRaBan(r.failure) };
    } finally { chot.current = false; setDangGhi(false); }
  }
  return { gui, dangGhi };
}

/** `luot`: mã đơn của lượt mở sẵn; không có thì cả bàn, riêng bàn ghép là lượt đầu còn thiếu vì cửa theo bàn chỉ nhận một mã bàn. */
export function NganChonSo({ phien, luot, dong, bao }: { phien: Phien; luot?: number; dong: () => void; bao: (s: string) => void }) {
  const con = luotConThieu(phien), ghep = phien.tables.length > 1;
  const [ma, setMa] = useState<number | null>(luot ?? (ghep ? con[0]?.sales_order_id ?? null : null));
  const chonLuot = con.find((r) => r.sales_order_id === ma) ?? null;
  const theoLuot = ma !== null;
  const sx = useBangSanXuat(), viec = useViecTram(theoLuot);
  const { gui, dangGhi } = useGuiDemRa();
  const [chon, setChon] = useState<Record<string, number>>({});
  const [loi, setLoi] = useState<string | null>(null);
  const nguon = theoLuot ? viec : sx;
  const ds = theoLuot ? chonLuot ? demRaLuot(chonLuot, viec.data?.jobs) : [] : demRaCua(phien, sx.data);
  const khoa = (i: ThuVanHanh) => `${i.menu_component_id}-${i.filling_option_ids.join(",")}-${i.component_name}`;
  // Số đã chọn không vượt phần bếp xong của lần đọc mới nhất.
  const da = ds.map((d) => ({ ...d, so: Math.min(chon[khoa(d.item)] ?? 0, d.daLam) }));
  const tong = da.reduce((n, d) => n + d.so, 0);
  // Người bưng phải biết món nào gói trước khi bày ra đĩa (VDB-12).
  const goi = (chonLuot ? [chonLuot] : con).flatMap((r) => r.lines.filter((d) => d.is_takeaway && (d.unfinished_quantity ?? 0) > 0));
  const khongGhiDuoc = ghep && !chonLuot;
  async function xacNhan() {
    if (!tong) return;
    setLoi(null);
    const r = await gui(phien, chonLuot, da);
    if (r.ok) { dong(); bao(r.cau); } else if (r.loi) setLoi(r.loi);
  }
  const doiLuot = (x: number | null) => { setMa(x); setChon({}); setLoi(null); };
  return <NganDay open onOpenChange={(open) => { if (!open && !dangGhi) dong(); }} className="trang-van-hanh" focusThay={veThe(phien.table_session_id)}
    tieuDe={`${nhanBan(phien)} · chọn số đem ra`} nhanChan="Ghi đem ra"
    chan={<><Button variant="outline" disabled={dangGhi} onClick={dong}>Huỷ</Button>
      <Button className="vh-primary" disabled={dangGhi || !tong || khongGhiDuoc} aria-busy={dangGhi} onClick={() => void xacNhan()}>{tong ? `Đem ra ${tong} cái` : "Chọn số để đem ra"}</Button></>}>
    {(con.length > 1 || theoLuot) && <div className="vh-chon-luot" role="group" aria-label="Đem ra cho">
      {!ghep && <Button variant="outline" aria-pressed={ma === null} disabled={dangGhi} onClick={() => doiLuot(null)}>Cả bàn</Button>}
      {con.map((r) => <Button key={r.sales_order_id} variant="outline" aria-pressed={ma === r.sales_order_id} disabled={dangGhi} onClick={() => doiLuot(r.sales_order_id)}>Lượt {r.round_no}</Button>)}
    </div>}
    {nguon.isError ? <p role="alert">Chưa đọc được số bếp đã làm. {theoLuot ? loiMe(nguon.error as unknown as ApiFailure) : loiVanHanh(nguon.error as unknown as ApiFailure)}</p> : !nguon.data ? <p role="status">Đang đọc số bếp đã làm…</p> : <>
      <p className="vh-muted">Chọn số cái mỗi thứ vừa đem ra; một lần xác nhận là một lệnh cho {chonLuot ? `lượt ${chonLuot.round_no}` : "cả bàn"}.</p>
      {goi.length > 0 && <p><span className="vh-badge">Gói mang về</span> {goi.map((d) => `${d.quantity} ${d.item_name.toLowerCase()}`).join(" · ")}</p>}
      {!ds.length && <p>{theoLuot ? "Lượt này" : "Bàn này"} đã ra đủ món.</p>}
      {da.map((d) => { const ten = tenThu(d.item), max = Math.min(7, d.daLam);
        return <div key={khoa(d.item)} className="vh-chon-so">
          <p><b>{ten}</b> <span className="vh-muted">· còn thiếu {d.item.missing} · bếp xong {d.daLam}</span></p>
          <div className="vh-so-chon" role="group" aria-label={`${ten}: số đem ra`}>{Array.from({ length: max + 1 }, (_, n) =>
            <Button key={n} variant="outline" aria-pressed={d.so === n} disabled={dangGhi} onClick={() => setChon({ ...chon, [khoa(d.item)]: n })}>{n}</Button>)}</div>
          {d.daLam < d.item.missing && <p className="vh-muted">Còn {d.item.missing - d.daLam} cái bếp chưa làm xong.</p>}
        </div>; })}
      <p role="status">{tong ? `Đem ra ${tong} cái: ${gonDem(da)}.` : "Chưa chọn số nào."}</p>
    </>}
    {loi && <p role="alert">{loi}</p>}
  </NganDay>;
}
