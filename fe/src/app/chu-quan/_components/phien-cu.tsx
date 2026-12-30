"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { useApi } from "@/lib/api/provider";
import { call } from "@/lib/api/client";
import type { Muc } from "./buoc-ban";
import { cauSo } from "./dem-ban";
import { loiThuTien, type BangVanHanh } from "./du-lieu-van-hanh";
import { ngayLich, ngayThang } from "./gio-cho";
import { veThe } from "./nhan-ban";

type Phien = BangVanHanh["sessions"][number];
type Cach = "cash" | "transfer";
/** Lượt gọi của ngày bán đang chạy: khách hôm nay, không phải khách của bàn bỏ quên. */
export const luotHomNay = (p: Phien, saleDate: string) => p.rounds.filter((r) => ngayLich(r.created_at) >= saleDate);

// VDB-10 (ADR-188 điểm 6): đóng bàn bỏ quên qua chính cửa thu tiền. Bàn chưa bấm Tính tiền thì gửi bước ấy trước rồi mới đóng. Số tiền là
// served_amount_vnd backend trả, màn không cộng trừ; ngày mở bàn ghi vào hoá đơn do backend suy. Lựa chọn *Không ai nhớ khách là ai* chờ U-170.
export function NganPhienCu({ m, phien, saleDate, chuaDocDon, dong, vanNgoi, xong, docLai }: {
  m: Muc; phien: Phien; saleDate: string; /** Hàng chờ chưa đọc được nên chưa biết còn lượt nào chưa duyệt. */ chuaDocDon: boolean;
  dong: () => void; vanNgoi: () => void; xong: (cau: string) => void; docLai: () => void;
}) {
  const api = useApi(), id = useId();
  const chot = useRef(false), daTinh = useRef(false);
  const [buoc, setBuoc] = useState<"chon" | "tra" | "no">("chon");
  const [cach, setCach] = useState<Cach | null>(null);
  const [ten, setTen] = useState("");
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const so = phien.served_amount_vnd, tu = ngayThang(m.cu!), hom = ngayThang(`${saleDate}T00:00:00+07:00`);
  const cho = m.don.length, moi = luotHomNay(phien, saleDate).length > 0;
  const con = phien.items.some((i) => i.missing > 0) ? cauSo(phien.items, "missing") : "";
  const khoa = ban || cho > 0 || moi;
  async function gui(body: { cash_vnd: number; transfer_vnd: number; debt_vnd: number; debtor_name?: string; paid_earlier?: boolean }, cau: string) {
    if (chot.current) return;
    chot.current = true; setBan(true); setLoi(null);
    const path = { table_session_id: phien.table_session_id };
    try {
      if (phien.session_status !== "awaiting_payment" && !daTinh.current) {
        const t = await call(api.POST("/table-sessions/{table_session_id}/bill-request", { params: { path } }));
        if (!t.ok) { setLoi(loiThuTien(t.failure)); docLai(); return; }
        daTinh.current = true;
      }
      const r = await call(api.POST("/table-sessions/{table_session_id}/closing", { params: { path }, body }));
      if (r.ok) xong(cau); else { setLoi(loiThuTien(r.failure)); docLai(); }
    } finally { chot.current = false; setBan(false); }
  }
  const doi = (b: typeof buoc) => { setBuoc(b); setLoi(null); };
  const quayLai = <Button variant="outline" disabled={ban} onClick={() => doi("chon")}>Quay lại</Button>;
  const duoi = `${m.nhan} chờ dọn.`;
  const chan = buoc === "tra" ? <>{quayLai}<Button className="vh-primary" disabled={khoa || !cach} aria-busy={ban}
      onClick={() => void gui({ cash_vnd: cach === "cash" ? so : 0, transfer_vnd: cach === "transfer" ? so : 0, debt_vnd: 0, paid_earlier: true }, `Đã ghi khách trả ${tien(so)} từ ngày ${tu}. ${duoi}`)}>Ghi đã trả {tien(so)}</Button></>
    : buoc === "no" ? <>{quayLai}<Button className="vh-primary" disabled={khoa || !ten.trim()} aria-busy={ban}
      onClick={() => void gui({ cash_vnd: 0, transfer_vnd: 0, debt_vnd: so, debtor_name: ten.trim() }, `Đã ghi ${ten.trim()} nợ ${tien(so)}. ${duoi}`)}>Ghi nợ {tien(so)}</Button></>
    : <Button variant="outline" className="col-span-2" disabled={ban} onClick={dong}>Để sau</Button>;
  return <NganDay open onOpenChange={(open) => { if (!open && !chot.current) dong(); }} className="trang-van-hanh" focusThay={veThe(phien.table_session_id)}
    tieuDe={`${m.nhan} · ${buoc === "tra" ? "khách đã trả" : buoc === "no" ? "ghi nợ" : `phiên từ ${tu}`}`} nhanChan="Xử lý phiên cũ" chan={chan}>
    {/* Đứng ở mọi bước: bảng đọc lại giữa chừng mà khoá nút thì phải nói vì sao. */}
    {cho > 0 && <p role="alert">Bàn còn {cho} lượt chưa duyệt. Hãy duyệt hoặc từ chối ở thẻ bàn trước, để khách không mất món mà không biết.</p>}
    {!cho && moi && <p role="alert">Hôm nay đã có khách gọi món ở bàn này, nên hoá đơn đang gồm cả món của hôm nay. Chọn <b>Khách vẫn đang ngồi</b>, rồi tính tiền như bàn thường và nhập từng phần.</p>}
    {chuaDocDon && <p role="alert">Chưa đọc được đơn chờ duyệt. Đóng bàn lúc này có thể bỏ mất lượt khách vừa gửi.</p>}
    {buoc === "chon" && <>
      <p>{so > 0 ? <>Món đã ra là <b>{tien(so)}</b>, chưa ai thu.</> : "Bàn chưa ra món nào nên không có gì để thu."}{con && ` Còn ${con} chưa ra; đóng bàn thì phần ấy bị bỏ, không thu.`}</p>
      <div className="vh-lua" role="group" aria-label="Khách của phiên cũ">
        {so > 0 ? <>
          <button type="button" disabled={khoa} onClick={() => doi("tra")}><b>Khách đã trả, quên bấm</b><small>Tiền vào sổ hôm nay {hom}, kèm ghi chú trả từ ngày {tu}</small></button>
          <button type="button" disabled={khoa} onClick={() => doi("no")}><b>Khách chưa trả</b><small>Ghi nợ, phải có tên người nợ</small></button>
        </> : <button type="button" disabled={khoa} aria-busy={ban} onClick={() => void gui({ cash_vnd: 0, transfer_vnd: 0, debt_vnd: 0 }, `Đã đóng phiên từ ngày ${tu}. ${duoi}`)}><b>Đóng bàn</b><small>Không thu gì, bàn sang chờ dọn</small></button>}
        <button type="button" disabled={ban} onClick={vanNgoi}><b>Khách vẫn đang ngồi</b><small>Chưa đóng, phục vụ và thu tiền như bàn thường</small></button>
      </div></>}
    {buoc === "tra" && <>
      <p>Hôm ấy khách trả bằng gì?</p>
      <div className="vh-so-chon" role="group" aria-label="Khách đã trả bằng">
        <Button variant="outline" disabled={ban} aria-pressed={cach === "cash"} onClick={() => setCach("cash")}>Tiền mặt</Button>
        <Button variant="outline" disabled={ban} aria-pressed={cach === "transfer"} onClick={() => setCach("transfer")}>Chuyển khoản</Button>
      </div>
      {cach && <p className="vh-note">{cach === "cash" ? `Két hôm nay không có ${tien(so)} này, nên lúc đếm sẽ thiếu đúng số ấy.` : `Tin báo có của ${tien(so)} nằm ở ngày ${tu}, không ở hôm nay.`} Tổng kết ngày {hom} ghi tên khoản này.</p>}
    </>}
    {buoc === "no" && <>
      <p>Số nợ <b>{tien(so)}</b></p>
      <Field><FieldLabel htmlFor={`${id}-ten`}>Tên người nợ</FieldLabel>
        <Input className="vh-o-nhap" id={`${id}-ten`} autoComplete="off" maxLength={100} value={ten} disabled={ban} onChange={(e) => setTen(e.target.value)} /></Field>
      <p className="vh-muted">Không ai nhớ khách là ai thì để bàn lại, chưa đóng: máy chưa có cách ghi khoản quán mất.</p>
    </>}
    {loi && <p role="alert">{loi}</p>}
  </NganDay>;
}
