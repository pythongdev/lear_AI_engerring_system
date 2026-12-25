"use client";

import { useState, type ReactNode } from "react";
import { Phone, ShoppingBag, Truck } from "lucide-react";
import { NganDay } from "@/components/shared/ngan-day";
import { Button } from "@/components/ui/button";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { chuLuc, useGhiDon } from "./don-gap";
import type { MucGoiLai } from "./du-lieu-van-hanh";

// T-463 (ADR-159 điểm 3–5; chỗ đặt: VH3-01 câu 6): nhóm *Cần gọi lại* đứng trước Duyệt. Thứ tự backend trả (lúc vào danh sách);
// mục chỉ rời khi có người bấm *Đã gọi*, kể cả khách không nghe máy, nên có thể còn từ hôm trước và hiện kèm ngày.
export function NhomCanGoiLai({ muc, readAt, bao, anHien, mo, vung }: {
  muc: MucGoiLai[]; readAt: string | undefined; bao: (cau: string) => void; anHien: ReactNode; mo: boolean; vung: string;
}) {
  const api = useApi();
  const { gui, dangGhi } = useGhiDon();
  const [chon, setChon] = useState<MucGoiLai | null>(null);
  const [loi, setLoi] = useState("");
  function daGoi(id: number, outcome: "reached" | "no_answer") {
    setLoi(""); bao("");
    void gui(() => call(api.POST("/orders/{sales_order_id}/callback", { params: { path: { sales_order_id: id } }, body: { outcome } })),
      () => { setChon(null); bao(`Đã ghi cuộc gọi cho đơn ${id}: ${outcome === "reached" ? "nói được với khách" : "không nghe máy"}.`); }, setLoi);
  }
  return <li className="nhom" aria-label="Cần gọi lại">
    <span className="vh-g warn" aria-hidden="true"><Phone className="size-4" /></span>
    <span className="than"><b>{muc.length} đơn cần gọi lại</b><small>Đơn web quán đã từ chối hoặc huỷ, chưa ai gọi khách</small></span>
    {anHien}
    <ul className="vh-viec-con" id={vung} hidden={!mo}>
      {muc.map((m) => {
        const giao = m.channel_code === "delivery", Icon = giao ? Truck : ShoppingBag, id = m.sales_order_id;
        return <li key={id} aria-label={`Đơn ${id}`}>
          <span className="than"><b><Icon aria-hidden="true" className="vh-kenh" />Đơn {id} · {giao ? "Giao tận nơi" : "Khách đến lấy"} · {m.cancel_kind === "rejected" ? "Từ chối" : "Huỷ"}</b>
            <small>Vào danh sách <time dateTime={m.listed_at}>{chuLuc(m.listed_at, readAt)}</time>{m.customer_needed_at && ` · hẹn ${chuLuc(m.customer_needed_at, readAt)}`}</small>
            {m.customer_name && <small>{m.customer_name}</small>}</span>
          <div className="vh-hd">
            <a className="vh-hop vh-goi" href={`tel:${m.customer_phone}`} aria-label={`Gọi ${m.customer_phone}, đơn ${id}`}><Phone aria-hidden="true" className="size-4" />{m.customer_phone}</a>
            <Button variant="outline" disabled={dangGhi} aria-label={`Đã gọi đơn ${id}`} onClick={() => { setLoi(""); setChon(m); }}>Đã gọi</Button>
          </div>
        </li>;
      })}
    </ul>
    {chon && <NganDay open onOpenChange={(open) => { if (!open && !dangGhi) setChon(null); }} className="trang-van-hanh"
      tieuDe={`Đã gọi đơn ${chon.sales_order_id}`} nhanChan="Kết quả cuộc gọi"
      moTa="Chọn kết quả cuộc gọi. Ghi xong thì đơn rời danh sách, kể cả khi khách không nghe máy."
      focusThay={() => document.querySelector<HTMLElement>("#vh-viec .vh-an-hien")}
      chan={<><Button variant="outline" disabled={dangGhi} aria-busy={dangGhi} onClick={() => daGoi(chon.sales_order_id, "no_answer")}>Không nghe máy</Button>
        <Button className="vh-primary" disabled={dangGhi} aria-busy={dangGhi} onClick={() => daGoi(chon.sales_order_id, "reached")}>Nói được với khách</Button></>}>
      {loi && <p role="alert">{loi}</p>}
    </NganDay>}
  </li>;
}
