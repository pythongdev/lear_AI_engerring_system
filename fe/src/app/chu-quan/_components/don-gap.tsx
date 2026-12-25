"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, Truck } from "lucide-react";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { loiVanHanh, type HangChoChuQuan } from "./du-lieu-van-hanh";

// T-449 (ADR-158 điểm 2 · 4 · 5; chỗ đặt: chủ repo 2026-12-25): nhóm *Đơn đang làm* của Việc tiếp theo, ngay sau nhóm Duyệt.
// Bày `active_orders` của GET /counter/queue đúng thứ tự backend trả (khoá xếp chung đã đưa đơn gấp lên đầu), FE không tự xếp.
type DonLam = HangChoChuQuan["active_orders"][number];
type LyDo = "staff" | "late_pickup";
const GIO_QUAN = 7 * 3600_000;
// Giờ quán dạng YYYY-MM-DDTHH:MM — vừa là giá trị ô datetime-local, vừa để hiện; không dùng múi giờ máy.
const giaTriO = (s: string) => new Date(Date.parse(s) + GIO_QUAN).toISOString().slice(0, 16);
const gioPhut = (s: string) => giaTriO(s).slice(11);
// Giờ quán, kèm ngày khi không cùng ngày với lúc đọc hoặc chưa có lúc đọc.
export function chuLuc(luc: string, readAt: string | undefined) {
  const [ngay, gio] = giaTriO(luc).split("T");
  return `${gio}${readAt && ngay === giaTriO(readAt).slice(0, 10) ? "" : ` ngày ${ngay.slice(8)}/${ngay.slice(5, 7)}`}`;
}
// Đơn tạm gác (ADR-158 điểm 4): đã xác nhận mà chưa có việc trạm; cửa needed-at chỉ nhận đơn như thế.
const tamGac = (d: DonLam) => d.status === "confirmed" && d.unserved_jobs === 0 && d.customer_needed_at != null;
const quaHen = (d: DonLam, readAt: string) => d.customer_needed_at != null && Date.parse(d.customer_needed_at) <= Date.parse(readAt);

function loiDonGap(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy xem lại đơn trước khi bấm lại.";
  if (f.kind === "rejected") switch (f.code) {
    case "not_on_counter_duty": return "Bạn chưa đứng quầy. Hãy nhận ca quầy trước khi thao tác với đơn.";
    case "order_transition_not_allowed": return "Đơn đã đổi trạng thái nên không làm được việc này nữa. Hãy xem lại đơn.";
    case "sales_order_not_found": return "Không còn đơn này. Hãy đọc lại hàng chờ.";
    case "order_callback_not_found": return "Đơn này không có trong danh sách cần gọi lại. Hãy đọc lại.";
    case "invalid_request": return "Giờ hẹn chưa đúng. Hãy chọn lại ngày và giờ.";
  }
  return loiVanHanh(f);
}

// Một lần bấm một lời gọi: `chot` chặn bấm lặp tới khi đọc lại xong; sau ghi chỉ invalidate rồi đọc lại (ADR-102).
export function useGhiDon() {
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  async function gui(lenh: () => ReturnType<typeof call>, xong: () => void, hong: (cau: string) => void) {
    if (chot.current) return;
    chot.current = true; setDangGhi(true);
    try {
      const r = await lenh();
      if (r.ok) xong(); else hong(loiDonGap(r.failure));
      await qc.invalidateQueries();
    } finally { chot.current = false; setDangGhi(false); }
  }
  return { gui, dangGhi };
}

function NganDoiGio({ don, dangGhi, loi, luu, dong }: { don: DonLam; dangGhi: boolean; loi: string; luu: (gio: string) => void; dong: () => void }) {
  const id = useId();
  const [gio, setGio] = useState(() => giaTriO(don.customer_needed_at!));
  const nop = (e: FormEvent) => { e.preventDefault(); if (gio) luu(gio); };
  return <NganDay open onOpenChange={(open) => { if (!open && !dangGhi) dong(); }} className="trang-van-hanh"
    tieuDe={`Đổi giờ hẹn đơn ${don.sales_order_id}`} nhanChan="Đổi giờ hẹn"
    chan={<><Button variant="outline" disabled={dangGhi} onClick={dong}>Huỷ</Button>
      <Button type="submit" form={`${id}-form`} className="vh-primary" disabled={dangGhi || !gio} aria-busy={dangGhi}>Lưu giờ hẹn</Button></>}>
    <form id={`${id}-form`} onSubmit={nop} className="space-y-2">
      <label htmlFor={`${id}-gio`}>Giờ hẹn mới</label>
      <Input id={`${id}-gio`} className="vh-o-nhap" type="datetime-local" required value={gio} disabled={dangGhi}
        aria-invalid={!!loi} aria-describedby={loi ? `${id}-loi` : undefined} onChange={(e) => setGio(e.target.value)} />
      {loi && <p id={`${id}-loi`} role="alert">{loi}</p>}
    </form>
  </NganDay>;
}

export function NhomDonDangLam({ don, readAt, duocGhi, bao, anHien, mo, vung }: {
  don: DonLam[]; readAt: string; duocGhi: boolean; bao: (cau: string) => void; anHien: ReactNode; mo: boolean; vung: string;
}) {
  const api = useApi();
  const { gui, dangGhi } = useGhiDon();
  const [doi, setDoi] = useState<DonLam | null>(null);
  const [loi, setLoi] = useState("");
  const nGap = don.filter((d) => d.urgent_since).length;
  const duong = (id: number) => ({ params: { path: { sales_order_id: id } } });
  function lamGap(id: number, reason: LyDo) {
    bao("");
    void gui(() => call(api.POST("/orders/{sales_order_id}/urgency", { ...duong(id), body: { reason } })), () => bao(`Đã đánh dấu gấp đơn ${id}.`), bao);
  }
  function boGap(id: number) {
    bao("");
    void gui(() => call(api.POST("/orders/{sales_order_id}/urgency/clearing", duong(id))), () => bao(`Đã bỏ gấp đơn ${id}.`), bao);
  }
  function luuGio(id: number, gio: string) {
    setLoi(""); bao("");
    void gui(() => call(api.POST("/orders/{sales_order_id}/needed-at", { ...duong(id), body: { customer_needed_at: `${gio}:00+07:00` } })),
      () => { setDoi(null); bao(`Đã đổi giờ hẹn đơn ${id}.`); }, setLoi);
  }
  const nutGap = (d: DonLam) => {
    const id = d.sales_order_id;
    if (d.urgent_since) return <Button variant="outline" disabled={dangGhi} aria-label={`Bỏ gấp đơn ${id}`} onClick={() => boGap(id)}>Bỏ gấp</Button>;
    // Điểm 5: máy không biết khách đã tới, người bấm. Đơn giao thì không có khách tới lấy, nên chỉ có nút Gấp thường.
    if (d.handover_code === "shop_pickup" && quaHen(d, readAt))
      return <Button className="vh-primary" disabled={dangGhi} aria-label={`Khách tới — làm gấp đơn ${id}`} onClick={() => lamGap(id, "late_pickup")}>Khách tới — làm gấp</Button>;
    return <Button variant="outline" disabled={dangGhi} aria-label={`Gấp đơn ${id}`} onClick={() => lamGap(id, "staff")}>Gấp</Button>;
  };
  return <li className="nhom" aria-label="Đơn đang làm">
    <span className="vh-g warn" aria-hidden="true">●</span>
    <span className="than"><b>{don.length} đơn đang làm</b><small>Đơn giao, đến lấy và đặt trước đã duyệt{nGap > 0 && ` · ${nGap} đơn gấp`}</small></span>
    {anHien}
    <ul className="vh-viec-con" id={vung} hidden={!mo}>
      {don.map((d) => {
        const giao = d.handover_code === "door_delivery", Icon = giao ? Truck : ShoppingBag, gac = tamGac(d);
        const lienHe = [d.customer_name, d.customer_phone].filter(Boolean).join(" · ");
        return <li key={d.sales_order_id} aria-label={`Đơn ${d.sales_order_id}`}>
          <span className="than"><b><Icon aria-hidden="true" className="vh-kenh" />Đơn {d.sales_order_id} · {giao ? "Giao tận nơi" : "Khách đến lấy"} · {tien(d.total_vnd)}</b>
            {d.urgent_since && <span className="vh-badge warn vh-gap">Gấp</span>}
            <small>Nhận <time dateTime={d.created_at}>{gioPhut(d.created_at)}</time>
              {d.customer_needed_at && ` · hẹn ${chuLuc(d.customer_needed_at, readAt)}`}
              {d.status !== "delivering" && quaHen(d, readAt) && " · đã qua giờ hẹn"}
              {d.status === "delivering" ? " · đang giao" : gac ? " · chưa xuống bếp" : d.unserved_jobs > 0 ? ` · còn ${d.unserved_jobs} việc` : " · đã đủ món"}</small>
            {lienHe && <small>{lienHe}</small>}</span>
          {duocGhi && d.status !== "delivering" && <div className={`vh-hd${gac ? "" : " mot"}`}>
            {nutGap(d)}
            {gac && <Button variant="outline" disabled={dangGhi} aria-label={`Đổi giờ hẹn đơn ${d.sales_order_id}`} onClick={() => { setLoi(""); setDoi(d); }}>Đổi giờ hẹn</Button>}
          </div>}
        </li>;
      })}
    </ul>
    {doi && <NganDoiGio don={doi} dangGhi={dangGhi} loi={loi} luu={(gio) => luuGio(doi.sales_order_id, gio)} dong={() => setDoi(null)} />}
  </li>;
}
