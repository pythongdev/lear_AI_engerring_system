"use client";

import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGuiMotLan } from "@/components/shared/du-lieu-soan-don";
import { NganDay } from "@/components/shared/ngan-day";
import { khoaViecTram } from "@/app/quay/san-xuat/du-lieu-me";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import type { Muc } from "./buoc-ban";
import { chuLuaChon, gioPhut } from "./dem-ban";
import type { Luot } from "./dem-ra";
import { khoaSanXuatVanHanh, loiVanHanh, type BangVanHanh } from "./du-lieu-van-hanh";
import { soBan, tenBanHien, veThe } from "./nhan-ban";

type S = components["schemas"];
type Phien = BangVanHanh["sessions"][number];
export type LanBot = S["OrderLineCut"];
type Dong = Luot["lines"][number];
type DongBan = { d: Dong; ma: number; luot: number; con: number; /** suất chưa cái nào ra */ chuaRa: number; /** suất còn cái chưa ra, kể cả ra dở */ chuaDu: number };

/** Mọi dòng đã duyệt còn suất của bàn, theo lượt. Số do backend trả (view phần còn lại), màn không trừ gì. */
const dongCua = (p: Phien): DongBan[] => p.rounds.filter((r) => r.status !== "awaiting_counter").flatMap((r) => r.lines.flatMap((d) =>
  d.order_line_id === undefined ? [] : [{ d, ma: d.order_line_id, luot: r.round_no, con: d.quantity, chuaRa: d.unserved_quantity ?? 0, chuaDu: d.unfinished_quantity ?? 0 }]));
export const coDongBot = (p: Phien) => dongCua(p).length > 0;
export const coDongGoi = (p: Phien) => dongCua(p).some((x) => x.chuaDu > 0);
const chonGi = (d: Dong) => d.portions?.length ? d.portions.map((s) => [s.item_name.toLowerCase(), chuLuaChon(s.options)].filter(Boolean).join(" ")).join(" + ") : chuLuaChon(d.options);
const daRaMay = (x: DongBan) => [[x.con - x.chuaDu, "đã bưng"], [x.chuaDu - x.chuaRa, "bưng dở"], [x.chuaRa, "chưa bưng"]].filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(", ");

const CHUA_NHAN_CA = "Bạn chưa đứng quầy nên chưa sửa món của bàn được. Hãy nhận ca quầy: đăng xuất, đăng nhập lại và chọn Đăng nhập tại quầy.";
function loiSuaMon(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy xem lại món của bàn trước khi bấm tiếp.";
  switch (f.code) {
    case "not_on_counter_duty": return CHUA_NHAN_CA;
    case "order_line_quantity_changed": return "Số suất của bàn vừa đổi ở máy khác. Hãy xem lại rồi chọn lại số cần bỏ.";
    case "order_line_has_served_portions": return "Vừa có suất được bưng ra. Hãy xem lại lời báo bên dưới, đúng thì bấm bỏ lần nữa.";
    case "order_line_all_served": return "Món này vừa bưng ra hết nên không đổi được nữa.";
    case "order_line_not_editable": return "Bàn đã đóng hoặc lượt này đã huỷ nên không sửa được nữa.";
    case "order_line_not_found": return "Không tìm thấy món này ở bàn. Hãy xem lại.";
    case "combo_portions_not_divisible": return "Các combo trong dòng chọn nhân khác nhau, nên chỉ bỏ được cả dòng.";
    default: return loiVanHanh(f);
  }
}
const khoaSauSua = [["service-board"], khoaSanXuatVanHanh, khoaViecTram, ["order-line-cuts"]] as const;
function useDocLaiSauSua() {
  const qc = useQueryClient();
  return () => { for (const queryKey of khoaSauSua) void qc.invalidateQueries({ queryKey }); };
}

const LY_DO = ["Khách đổi ý", "Gọi nhầm", "Hết món"] as const;
type Phieu = { body: S["OrderLineCutRequest"]; tong: number };
// VDB-12 (ADR-191; bản mẫu v4, `NGAN.boMon`): bỏ từng suất, bắt buộc lý do. Mỗi dòng gửi kèm số suất người bấm đang thấy, nên máy khác vừa đổi thì
// máy chủ từ chối chứ không bỏ nhầm. Mất phản hồi thì giữ nguyên phiếu và dấu; người bấm Gửi lại mới gửi, máy không tự gửi.
export function NganBotMon({ m, phien, coCa, dong, xong }: { m: Muc; phien: Phien; coCa: boolean; dong: () => void; xong: (cau: string) => void }) {
  const api = useApi(), docLai = useDocLaiSauSua();
  const [chon, setChon] = useState<Record<number, number>>({});
  const [lyDo, setLyDo] = useState("");
  const { gui, dangGui, choGuiLai, loi } = useGuiMotLan(async (p: Phieu) => {
    const r = await call(api.POST("/table-sessions/{table_session_id}/order-line-cuts", { params: { path: { table_session_id: phien.table_session_id } }, body: p.body }));
    docLai();
    return r;
  }, (f) => f.kind === "rejected" ? loiSuaMon(f) : "Chưa rõ máy chủ đã ghi hay chưa. Bấm Gửi lại: máy gửi đúng lần cũ, không bỏ thành hai lần.",
  async (p) => { xong(`Đã bỏ ${p.tong} suất của ${m.nhan}. Màn bếp và điện thoại khách tự đổi theo.`); });
  // Số chọn không vượt phần còn lại của lần đọc mới nhất; dòng combo chọn khác nhau chỉ có hai mức: không, hoặc cả dòng (U-179).
  const ds = dongCua(phien).map((x) => { const n = chon[x.ma] ?? 0, le = x.d.uniform_portions === false && x.con > 1; return { ...x, le, so: le ? n && x.con : Math.min(n, x.con) }; });
  const tong = ds.reduce((n, x) => n + x.so, 0), bung = ds.some((x) => x.so > x.chuaRa), khoa = dangGui || choGuiLai;
  const thoat = () => { if (!dangGui) dong(); };
  const bam = () => void gui(() => ({ tong, body: { submission_code: crypto.randomUUID(), reason: lyDo, includes_served: bung,
    lines: ds.filter((x) => x.so > 0).map((x) => ({ order_line_id: x.ma, quantity: x.so, expected_quantity: x.con })) } }));
  return <NganDay open onOpenChange={(open) => { if (!open) thoat(); }} className="trang-van-hanh" focusThay={veThe(phien.table_session_id)} tieuDe={`${m.nhan} · bỏ hoặc bớt món`} nhanChan="Bỏ món"
    chan={!coCa ? <Button variant="outline" className="col-span-2" onClick={thoat}>Đóng</Button> : <><Button variant="outline" disabled={dangGui} onClick={thoat}>{choGuiLai ? "Đóng" : "Huỷ"}</Button>
      <Button className="vh-primary" disabled={dangGui || (!choGuiLai && (!tong || !lyDo))} aria-busy={dangGui} onClick={bam}>{dangGui ? "Đang ghi…" : choGuiLai ? "Gửi lại" : tong ? `Bỏ ${tong} suất` : "Bỏ món"}</Button></>}>
    {!coCa ? <p role="alert">{CHUA_NHAN_CA}</p> : <>
      {loi && <p role="alert">{loi}</p>}
      {!ds.length && <p>Bàn không còn món nào để bỏ.</p>}
      <ul className="vh-bot" aria-label="Món của bàn">{ds.map((x) => {
        const ten = x.d.item_name, nhan = `${ten}, lượt ${x.luot}`, gi = chonGi(x.d), buoc = x.le ? x.con : 1;
        const doi = (n: number) => setChon({ ...chon, [x.ma]: n });
        return <li key={x.ma}><div><b>{ten}</b><small>Lượt {x.luot}{gi && `, ${gi}`}, {daRaMay(x)}</small>{x.le && <small>Các combo chọn khác nhau nên chỉ bỏ được cả dòng.</small>}</div>
          <div className="vh-dem" role="group" aria-label={`Số suất bỏ: ${nhan}`}>
            <Button variant="outline" size="icon" aria-label={`Bỏ ít đi: ${nhan}`} disabled={khoa || x.so === 0} onClick={() => doi(x.so - buoc)}><Minus aria-hidden="true" /></Button>
            <output>{x.so}</output>
            <Button variant="outline" size="icon" aria-label={`Bỏ thêm: ${nhan}`} disabled={khoa || x.so >= x.con} onClick={() => doi(x.so + buoc)}><Plus aria-hidden="true" /></Button></div></li>;
      })}</ul>
      {bung && <div className="vh-het-ban" role="status"><b className="flex items-center gap-2"><CircleAlert aria-hidden="true" className="size-5 shrink-0" />Có suất đã bưng ra</b><p>Bỏ suất này thì khách không trả tiền phần đã bưng.</p></div>}
      {ds.length > 0 && <div><p className="vh-muted">Lý do, bắt buộc</p>
        <div className="vh-so-chon mt-2" role="group" aria-label="Lý do">{LY_DO.map((t) => <Button key={t} variant="outline" aria-pressed={lyDo === t} disabled={khoa} onClick={() => setLyDo(t)}>{t}</Button>)}</div></div>}
    </>}
  </NganDay>;
}

// VDB-12 A4 (bản mẫu v4, `NGAN.mangVe`): chạm một dòng là đổi dấu cả dòng ấy. Dấu hiện theo số đọc lại từ máy chủ, không đổi trước ở màn.
export function NganMangVe({ m, phien, coCa, dong }: { m: Muc; phien: Phien; coCa: boolean; dong: () => void }) {
  const api = useApi(), docLai = useDocLaiSauSua(), chot = useRef(false);
  const [ghi, setGhi] = useState<number | null>(null);
  const [tin, setTin] = useState<{ loi: boolean; cau: string } | null>(null);
  const ds = dongCua(phien).filter((x) => x.chuaDu > 0);
  async function doi(x: DongBan) {
    if (chot.current) return;
    chot.current = true; setGhi(x.ma); setTin(null);
    try {
      const mang = !x.d.is_takeaway;
      const r = await call(api.PUT("/order-lines/{order_line_id}/takeaway", { params: { path: { order_line_id: x.ma } }, body: { is_takeaway: mang } }));
      docLai();
      setTin(r.ok ? { loi: false, cau: `${x.d.item_name}, lượt ${x.luot}: ${mang ? "gói mang về" : "ăn tại bàn"}.` } : { loi: true, cau: loiSuaMon(r.failure) });
    } finally { chot.current = false; setGhi(null); }
  }
  return <NganDay open onOpenChange={(open) => { if (!open && !chot.current) dong(); }} className="trang-van-hanh" focusThay={veThe(phien.table_session_id)} tieuDe={`${m.nhan} · gói mang về`} nhanChan="Gói mang về"
    chan={<Button className="vh-primary col-span-2" disabled={ghi !== null} onClick={dong}>Xong</Button>}>
    {!coCa ? <p role="alert">{CHUA_NHAN_CA}</p> : <>
      <p className="vh-muted">Chọn món cần gói. Bếp và người bưng thấy chữ gói mang về, hoá đơn không đổi.</p>
      {tin && <p role={tin.loi ? "alert" : "status"}>{tin.cau}</p>}
      {ds.length ? <div className="vh-lua" role="group" aria-label="Món cần gói mang về">{ds.map((x) => { const gi = chonGi(x.d);
        return <button key={x.ma} type="button" aria-pressed={x.d.is_takeaway === true} disabled={ghi !== null} aria-busy={ghi === x.ma} onClick={() => void doi(x)}><b>{x.con} {x.d.item_name}</b>
          <small>Lượt {x.luot}{gi && `, ${gi}`}{x.chuaRa < x.con && `, ${daRaMay(x)}`}, <strong>{x.d.is_takeaway ? "✓ gói mang về" : "ăn tại bàn"}</strong></small></button>; })}</div>
        : <p>Không còn món nào chưa bưng.</p>}
    </>}
  </NganDay>;
}

/** Từng lần bớt: mấy suất, vì sao, ai, lúc nào. Chỉ màn quán; điện thoại khách không nhận dữ liệu này. */
export const chuBot = (c: LanBot) => `${c.reason}. ${c.person_name}, ${gioPhut(c.cut_at)}${c.served_quantity ? `. ${c.served_quantity} suất đã bưng ra` : ""}`;
export function MonDaBot({ cuts }: { cuts: LanBot[] }) {
  return cuts.length > 0 && <div className="vh-mon-bot"><h4>Món đã bỏ</h4><ul className="mon-ra" aria-label="Món đã bỏ">{cuts.map((c) => <li key={c.order_line_cut_id}><b>{c.quantity} {c.item_name}</b>: {chuBot(c)}</li>)}</ul></div>;
}
export const banCuaBot = (c: LanBot) => tenBanHien(c.table_labels.map(soBan).join(" + "));
export function useMonDaBot(ngay: string) {
  const api = useApi();
  return useQuery({ queryKey: ["order-line-cuts", ngay], queryFn: async () => {
    const r = await call(api.GET("/order-line-cuts", { params: { query: { sale_date: ngay } } }));
    if (!r.ok) throw r.failure;
    return r.data;
  } });
}
