"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { useGuiMotLan } from "@/components/shared/du-lieu-soan-don";
import { NganDay } from "@/components/shared/ngan-day";
import { Button } from "@/components/ui/button";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { loiVanHanh, useBanQuan, type BanQuan } from "./du-lieu-van-hanh";
import { soBan, tenBanHien } from "./nhan-ban";
import type { DonLam } from "./trao-don";

type Phieu = { don: number; ban: BanQuan; submission_code: string };

function loiVaoBan(f: ApiFailure) {
  if (f.kind !== "rejected") return "Chưa rõ máy chủ đã chuyển hay chưa. Bấm Gửi lại: máy gửi đúng lần cũ, món không vào bàn hai lần.";
  switch (f.code) {
    case "not_on_counter_duty": return "Bạn chưa đứng quầy. Hãy nhận ca quầy rồi làm lại.";
    case "dining_table_needs_cleaning": return "Bàn này đang chờ dọn. Hãy bấm Đã dọn ở thẻ bàn, hoặc chọn bàn khác.";
    case "order_prepayment_not_refunded": return "Khách đã trả tiền trước cho đơn này. Hãy trả lại tiền cho khách trước, rồi mới chuyển vào bàn.";
    case "order_transition_not_allowed": return "Đơn đã đổi trạng thái, có thể người khác vừa chuyển, trao hay huỷ. Hãy đóng ngăn này rồi xem lại đơn.";
    case "sales_order_not_found": return "Không còn đơn này. Hãy đọc lại hàng chờ.";
  }
  return loiVanHanh(f);
}

// VDB-13 (ADR-192): khách đặt trước tới nơi muốn ngồi. Một lời gọi huỷ đơn cũ và đưa đúng món ấy vào bàn; giá, giờ đặt và phần bếp đã làm do backend giữ.
// `boQuen`: bàn mở từ hôm trước chưa đóng, không mời chọn vì món mới sẽ vào hoá đơn của khách cũ. null là chưa biết: chỉ mời bàn trống.
export function NganVaoBan({ don, boQuen, dong, xong }: { don: DonLam; boQuen: ReadonlySet<number> | null; dong: () => void; xong: (cau: string) => void }) {
  const api = useApi(), qc = useQueryClient(), ban = useBanQuan();
  const [chon, setChon] = useState<number | null>(null);
  const { gui, dangGui, choGuiLai, loi } = useGuiMotLan(async (p: Phieu) => {
    const r = await call(api.POST("/orders/{sales_order_id}/seating", { params: { path: { sales_order_id: p.don } }, body: { submission_code: p.submission_code, dining_table_id: p.ban.dining_table_id } }));
    // Bị từ chối thì màn có thể đang cũ; chưa rõ kết quả thì giữ nguyên ngăn để gửi lại.
    if (!r.ok && r.failure.kind === "rejected") void qc.invalidateQueries();
    return r;
  }, loiVaoBan, async (p, data) => { xong(`Món của đơn ${p.don} đã vào ${tenBanHien(p.ban.label)}, ${tien(data.total_vnd)}. Khách trả tiền ở bàn.`); });
  const id = don.sales_order_id, khoa = dangGui || choGuiLai;
  const daTra = don.prepaid_cash_vnd > 0 || don.prepaid_transfer_vnd > 0;
  const co = (ban.data?.tables ?? []).filter((b) => b.state !== "needs_cleaning" && (boQuen ? !boQuen.has(b.dining_table_id) : b.state === "empty"));
  const nhan = co.find((b) => b.dining_table_id === chon);
  const nhom = (ten: string, ds: BanQuan[]) => ds.length > 0 && <section className="space-y-2"><h3>{ten}</h3>
    <div role="group" aria-label={ten} className="vh-soan-ban">{ds.map((b) => <button key={b.dining_table_id} type="button" aria-label={tenBanHien(b.label)} aria-pressed={chon === b.dining_table_id} onClick={() => setChon(b.dining_table_id)}>{soBan(b.label)}</button>)}</div></section>;
  return <NganDay open onOpenChange={(open) => { if (!open && !dangGui) dong(); }} className="trang-van-hanh" tieuDe={`Đơn ${id}: tới ăn tại quán`} nhanChan="Chuyển vào bàn"
    chan={<><Button variant="outline" disabled={dangGui} onClick={dong}>{choGuiLai ? "Đóng" : "Huỷ"}</Button>
      <Button className="vh-primary" disabled={dangGui || (!choGuiLai && (!nhan || daTra))} aria-busy={dangGui}
        onClick={() => void gui(() => ({ don: id, ban: nhan!, submission_code: crypto.randomUUID() }))}>{dangGui ? "Đang chuyển…" : choGuiLai ? "Gửi lại" : "Chuyển vào bàn"}</Button></>}>
    {loi && <p role="alert">{loi}</p>}
    <p><b>{don.lines.map((l) => `${l.quantity} ${l.item_name}`).join(", ")}</b> · {tien(don.total_vnd)}</p>
    {don.contact_note && <p><b>Khách ghi:</b> {don.contact_note}</p>}
    <p className="vh-muted">Món vào hoá đơn của bàn theo giá lúc khách đặt và giữ chỗ theo giờ đã đặt. Phần bếp làm rồi không phải làm lại.</p>
    {daTra ? <p role="alert"><b>Khách đã trả trước</b> {[don.prepaid_cash_vnd > 0 && `${tien(don.prepaid_cash_vnd)} tiền mặt`, don.prepaid_transfer_vnd > 0 && `${tien(don.prepaid_transfer_vnd)} chuyển khoản`].filter(Boolean).join(" và ")}. Trả lại tiền cho khách trước, rồi mới chuyển vào bàn được.</p> : <>
      {ban.isPending && <p role="status">Đang đọc các bàn…</p>}
      {ban.isError && <div role="alert" className="space-y-2"><p>Chưa đọc được các bàn.</p><Button variant="outline" onClick={() => void ban.refetch()}>Đọc lại bàn</Button></div>}
      <fieldset disabled={khoa} className="vh-soan">
        {nhom("Bàn trống", co.filter((b) => b.state === "empty"))}
        {nhom("Bàn đang có khách, tính chung hoá đơn", co.filter((b) => b.state === "in_session"))}
        {ban.data && !boQuen && <p className="vh-muted">Chưa đọc được bảng bàn nên chỉ chọn được bàn trống. Muốn ghép vào bàn đang có khách, hãy đọc lại trang.</p>}
        {ban.data && !co.length && <p>Chưa có bàn nào nhận khách được. Hãy dọn một bàn trước.</p>}
      </fieldset></>}
  </NganDay>;
}
