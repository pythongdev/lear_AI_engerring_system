"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { BoSoanMon, dongGui, duMon, useGiaCombo, type DongSoan } from "@/components/shared/bo-soan-mon";
import { loiSoanDon, useGuiMotLan, useMenuSoan } from "@/components/shared/du-lieu-soan-don";
import { NganDay } from "@/components/shared/ngan-day";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { soBan } from "./nhan-ban";

/** `ma`: bàn gửi trong đơn (bàn ghép lấy bàn đầu, backend tự vào đúng phiên). */
export type BanGoiHo = { ma: number; ten: string };
type BanTrong = { ma: number; label: string };
type Phieu = { ban: BanGoiHo; body: components["schemas"]["TableOrderRequest"] };
export type GoiHoXong = { ban: BanGoiHo; tong: number; phien: number; /** Đọc lại bảng bàn được. */ docDuoc: boolean };

const CHUA_NHAN_CA = "Bạn chưa đứng quầy nên chưa gọi hộ được. Hãy đăng xuất, đăng nhập lại và chọn Đăng nhập tại quầy.";
function loiGoiHo(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa rõ máy chủ đã nhận lượt này hay chưa. Bấm Gửi lại: máy gửi đúng lượt cũ, không thành hai đơn.";
  switch (f.code) {
    case "not_on_counter_duty": return CHUA_NHAN_CA;
    case "unauthenticated": return "Phiên đăng nhập đã hết. Hãy đăng nhập lại.";
    case "dining_table_needs_cleaning": return "Bàn này đang chờ dọn nên chưa nhận khách được. Hãy bấm Đã dọn ở thẻ bàn, hoặc chọn bàn khác.";
    case "menu_item_discontinued": return "Có món đã ngừng bán. Hãy xoá dòng món ấy rồi gọi lại.";
    case "outside_selling_hours": return "Đang ngoài giờ bán nên máy chưa nhận đơn.";
    case "order_intake_paused": return "Quán đang tạm dừng nhận đơn nên chưa gọi hộ được.";
    default: return loiSoanDon(f);
  }
}
const khoaSauGoi = [["service-board"], ["dining-tables"], ["counter/queue"], ["production-board"]] as const;

// VDB-11 (ADR-188): gọi hộ khách nói miệng mà không rời trang Vận hành. Cùng cửa, cùng bộ soạn món, cùng khuôn gửi một lần với /quay/goi-mon; đơn quầy
// ghi thì xuống bếp luôn, không chờ duyệt. Mất phản hồi mà đóng ngăn thì phiếu vẫn còn: lần mở sau, từ bàn nào cũng vậy, hiện lại đúng phiếu ấy để gửi
// lại, vì soạn phiếu mới lúc chưa rõ kết quả có thể thành hai đơn.
export function useGoiHo({ trong, coCa, xong }: { trong: BanTrong[]; coCa: boolean; xong: (x: GoiHoXong) => void }) {
  const [o, setO] = useState<{ ban: BanGoiHo | null; mo: boolean } | null>(null);
  const mo = (ban: BanGoiHo | null) => setO((cu) => cu ? { ...cu, mo: true } : { ban, mo: true });
  return { mo, ngan: o && <NganGoiHo ban={o.ban} mo={o.mo} trong={trong} coCa={coCa} dong={(giu) => setO(giu ? { ...o, mo: false } : null)} xong={xong} /> };
}
function NganGoiHo({ ban, mo, trong, coCa, dong, xong }: { ban: BanGoiHo | null; mo: boolean; trong: BanTrong[]; coCa: boolean; dong: (giu: boolean) => void; xong: (x: GoiHoXong) => void }) {
  const api = useApi(), qc = useQueryClient(), menu = useMenuSoan();
  const [chon, setChon] = useState<BanGoiHo | null>(null);
  const [lines, setLines] = useState<DongSoan[]>([]);
  const quotes = useGiaCombo(lines);
  const { gui, dangGui, choGuiLai, loi } = useGuiMotLan(async (p: Phieu) => {
    const r = await call(api.POST("/table-orders", { body: p.body }));
    // Bị từ chối hay chưa rõ đều có thể vì màn đang cũ: đọc lại menu và bàn, phiếu đang soạn giữ nguyên.
    if (!r.ok) for (const queryKey of [["menu"], ...khoaSauGoi]) void qc.invalidateQueries({ queryKey });
    return r;
  }, loiGoiHo, async (p, data) => {
    dong(false);
    const doc = await Promise.allSettled(khoaSauGoi.map((queryKey) => qc.invalidateQueries({ queryKey }, { throwOnError: true })));
    xong({ ban: p.ban, tong: data.total_vnd, phien: data.table_session_id, docDuoc: doc[0].status === "fulfilled" });
  });
  // Bàn vừa chọn có khách ngồi hay vừa chờ dọn thì thôi chọn; phiếu đang chờ gửi lại giữ bàn của nó.
  const nhan = ban ?? (chon && (choGuiLai || dangGui || trong.some((b) => b.ma === chon.ma)) ? chon : null);
  const khoa = dangGui || choGuiLai;
  const bam = () => void gui(() => ({ ban: nhan!, body: { submission_code: crypto.randomUUID(), dining_table_id: nhan!.ma, lines: lines.map((d) => ({ ...dongGui(d), is_takeaway: d.is_takeaway })) } }));
  const thoat = () => { if (!dangGui) dong(choGuiLai); };
  const chan = !coCa && !choGuiLai ? <Button variant="outline" className="col-span-2" onClick={thoat}>Đóng</Button> : <>
    <Button variant="outline" disabled={dangGui} onClick={thoat}>{choGuiLai ? "Đóng" : "Huỷ"}</Button>
    <Button className="vh-primary" disabled={dangGui || (!choGuiLai && !(nhan && duMon(lines, quotes)))} aria-busy={dangGui} onClick={bam}>
      {dangGui ? "Đang gửi…" : choGuiLai ? "Gửi lại" : lines.length ? `Gọi món (${lines.length} dòng)` : "Gọi món"}</Button></>;
  return <NganDay open={mo} onOpenChange={(open) => { if (!open) thoat(); }} className="trang-van-hanh" tieuDe={ban || choGuiLai ? `${nhan!.ten} · gọi hộ` : "Gọi hộ khách mới"} nhanChan="Gọi hộ" chan={chan}>
    {!coCa && !choGuiLai ? <p role="alert">{CHUA_NHAN_CA}</p> : <>
      {loi && <p role="alert">{loi}</p>}
      <p className="vh-muted">Xuống bếp luôn, không cần duyệt lại.{ban && " Tính chung hoá đơn của bàn."}</p>
      {menu.isPending && <p role="status">Đang đọc menu…</p>}
      {menu.isError && <div role="alert" className="space-y-2"><p>Chưa đọc được menu.{menu.data && " Đang hiện bản đọc trước."}</p>
        <Button variant="outline" className="vh-sm" onClick={() => void menu.refetch()}>Đọc lại menu</Button></div>}
      <fieldset disabled={khoa} className="vh-soan">
        {!ban && <div role="group" aria-label="Chọn bàn trống" className="vh-soan-ban">
          {trong.length ? trong.map((b) => { const ten = `Bàn ${soBan(b.label)}`; return <button key={b.ma} type="button" aria-label={ten} aria-pressed={nhan?.ma === b.ma} onClick={() => setChon({ ma: b.ma, ten })}>{soBan(b.label)}</button>; })
            : <p>Hết bàn trống. Hãy dọn một bàn trước.</p>}</div>}
        {menu.data && <BoSoanMon items={menu.data.items} combos={menu.data.combos} lines={lines} onChange={setLines} mangVe quotes={quotes} />}
      </fieldset>
    </>}
  </NganDay>;
}
