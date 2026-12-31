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
import { loiVanHanh, useBangSanXuat } from "./du-lieu-van-hanh";
import { buocCuaDon, loiTraoDon, NganHuyDon, NganTraoDon, phanDaLam, type BuocDon, type DonLam } from "./trao-don";
import { NganVaoBan } from "./vao-ban";

// T-449 (ADR-158 điểm 2 · 4 · 5; chỗ đặt: chủ repo 2026-12-25): nhóm *Đơn đang làm* của Việc tiếp theo, ngay sau nhóm Duyệt.
// Bày `active_orders` của GET /counter/queue đúng thứ tự backend trả (khoá xếp chung đã đưa đơn gấp lên đầu), FE không tự xếp.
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
  async function gui(lenh: () => ReturnType<typeof call>, xong: () => void, hong: (cau: string) => void, loiCua = loiDonGap) {
    if (chot.current) return;
    chot.current = true; setDangGhi(true);
    try {
      const r = await lenh();
      if (r.ok) xong(); else hong(loiCua(r.failure));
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

export function NhomDonDangLam({ don, boQuen, readAt, duocGhi, laChu, bao, anHien, mo, vung }: {
  don: DonLam[]; /** Bàn mở từ hôm trước chưa đóng; null là chưa đọc được bảng bàn. */ boQuen: ReadonlySet<number> | null; readAt: string; duocGhi: boolean; laChu: boolean; bao: (cau: string) => void; anHien: ReactNode; mo: boolean; vung: string;
}) {
  const api = useApi();
  const { gui, dangGhi } = useGhiDon();
  const qc = useQueryClient(), sx = useBangSanXuat();
  const [doi, setDoi] = useState<DonLam | null>(null);
  // Ngăn thu và ngăn huỷ giữ mã đơn, nên số tiền và món đã làm luôn theo lần đọc mới nhất; đơn rời nhóm thì ngăn tự đóng.
  const [thu, setThu] = useState<number | null>(null);
  const [huy, setHuy] = useState<number | null>(null);
  // Ngăn vào bàn giữ cả đơn: chưa rõ kết quả mà đơn đã rời nhóm thì vẫn phải gửi lại được đúng lần cũ (VDB-13).
  const [vao, setVao] = useState<DonLam | null>(null);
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
  function lamBuoc(d: DonLam, viec: BuocDon["viec"]) {
    const id = d.sales_order_id;
    bao("");
    if (viec === "trao" || viec === "giao") { setThu(id); return; }
    if (viec === "roi") { void gui(() => call(api.POST("/orders/{sales_order_id}/departure", duong(id))), () => bao(`Đơn ${id} đã rời quán, đang giao.`), bao, loiTraoDon); return; }
    const items = sx.data ? phanDaLam(id, sx.data) : [];
    if (!items.length) { bao("Chưa đọc được phần bếp đã làm của đơn này. Hãy đọc lại rồi bấm lại."); return; }
    void gui(() => call(api.POST("/served-marks", { body: { sales_order_id: id, items } })), () => bao(`Đã đưa đủ món đơn ${id}. Giờ thu tiền được.`), bao, loiTraoDon);
  }
  function huyDon(id: number) {
    setLoi(""); bao("");
    void gui(() => call(api.POST("/orders/{sales_order_id}/cancellation", duong(id))), () => { setHuy(null); bao(`Đã huỷ đơn ${id}.`); }, setLoi, loiTraoDon);
  }
  const donThu = don.find((d) => d.sales_order_id === thu), donHuy = don.find((d) => d.sales_order_id === huy);
  const nutBuoc = (d: DonLam) => {
    const b = buocCuaDon(d), id = d.sales_order_id;
    return b && <div className="vh-hd mot">
      <Button className="vh-primary" disabled={dangGhi || !!b.vi} aria-describedby={b.vi ? `vh-vi-${id}` : undefined} aria-label={`${b.nhan} đơn ${id}`} onClick={() => lamBuoc(d, b.viec)}>{b.nhan}</Button>
      {b.vi && <small id={`vh-vi-${id}`}>{b.vi}</small>}
    </div>;
  };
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
        return <li key={d.sales_order_id} id={`vh-don-${d.sales_order_id}`} tabIndex={-1} className="vh-khoi" aria-label={`Đơn ${d.sales_order_id}`}>
          <span className="than"><b><Icon aria-hidden="true" className="vh-kenh" />Đơn {d.sales_order_id} · {giao ? "Giao tận nơi" : "Khách đến lấy"} · {tien(d.total_vnd)}</b>
            {d.urgent_since && <span className="vh-badge warn vh-gap">Gấp</span>}
            <small>Nhận <time dateTime={d.created_at}>{gioPhut(d.created_at)}</time>
              {d.customer_needed_at && ` · hẹn ${chuLuc(d.customer_needed_at, readAt)}`}
              {d.status !== "delivering" && quaHen(d, readAt) && " · đã qua giờ hẹn"}
              {d.status === "delivering" ? " · đang giao" : gac ? " · chưa xuống bếp" : d.pending_jobs > 0 ? ` · bếp còn ${d.pending_jobs} việc` : d.unserved_jobs > 0 ? " · bếp đã xong" : " · đã đưa đủ món"}</small>
            {lienHe && <small>{lienHe}</small>}</span>
          {duocGhi && nutBuoc(d)}
          {duocGhi && d.status !== "delivering" && <div className="vh-hd le">
            {nutGap(d)}
            {gac && <Button variant="outline" disabled={dangGhi} aria-label={`Đổi giờ hẹn đơn ${d.sales_order_id}`} onClick={() => { setLoi(""); setDoi(d); }}>Đổi giờ hẹn</Button>}
            <Button variant="outline" disabled={dangGhi} aria-label={`Tới ăn tại quán, đơn ${d.sales_order_id}`} onClick={() => { bao(""); setVao(d); }}>Tới ăn tại quán</Button>
            <Button variant="outline" disabled={dangGhi} aria-label={`Huỷ đơn ${d.sales_order_id}`} onClick={() => { setLoi(""); setHuy(d.sales_order_id); }}>Huỷ đơn</Button>
          </div>}
        </li>;
      })}
    </ul>
    {donThu && <NganTraoDon key={donThu.sales_order_id} don={donThu} laChu={laChu} dong={() => setThu(null)} xong={(cau) => { setThu(null); bao(cau); void qc.invalidateQueries(); }} />}
    {donHuy && <NganHuyDon don={donHuy} dangGhi={dangGhi} loi={loi} dong={() => setHuy(null)} huy={() => huyDon(donHuy.sales_order_id)} />}
    {vao && <NganVaoBan key={vao.sales_order_id} don={don.find((d) => d.sales_order_id === vao.sales_order_id) ?? vao} boQuen={boQuen} dong={() => { setVao(null); void qc.invalidateQueries(); }} xong={(cau) => { setVao(null); bao(cau); void qc.invalidateQueries(); }} />}
    {doi && <NganDoiGio don={doi} dangGhi={dangGhi} loi={loi} luu={(gio) => luuGio(doi.sales_order_id, gio)} dong={() => setDoi(null)} />}
  </li>;
}
