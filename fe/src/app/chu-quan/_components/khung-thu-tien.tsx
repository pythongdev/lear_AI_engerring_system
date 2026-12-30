"use client";

import { useId, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";

// VDB-05: ngăn nhập tiền dùng chung cho bàn (đóng phiên) và đơn không bàn (trao, giao xong), tách từ `thu-tien-ban.tsx` (T-512).
// Ô tiền nhận chữ số; dấu chấm, khoảng trắng bị bỏ. Rỗng ⇒ 0. Chỉ đọc số người gõ, không cộng trừ: backend kiểm các phần tiền.
const docSo = (s: string) => Number(s.replace(/\D/g, "") || "0");
export type PhanTien = { cash_vnd: number; transfer_vnd: number; debt_vnd: number; debtor_name?: string; debt_note?: string; discount_vnd?: number; discount_customer_name?: string };

const noi = (ds: (string | false)[]) => ds.filter(Boolean).join(", ");
/** Phần nợ và phần giảm của câu báo sau khi ghi, rỗng khi không có. Đọc đúng các ô backend vừa nhận, không cộng trừ (T-595). */
export const cauNoGiam = (p: PhanTien) => noi([p.debt_vnd > 0 && `ghi nợ ${tien(p.debt_vnd)}`, !!p.discount_vnd && `giảm ${tien(p.discount_vnd)}`]);
/** Phần vừa nhận theo từng cách trả, rồi phần nợ và phần giảm. */
export function cauPhanTien(p: PhanTien) {
  const nhan = [p.cash_vnd > 0 && `${tien(p.cash_vnd)} tiền mặt`, p.transfer_vnd > 0 && `${tien(p.transfer_vnd)} chuyển khoản`].filter(Boolean).join(" và ");
  return noi([!!nhan && `thu ${nhan}`, cauNoGiam(p)]);
}
/** due_vnd là số trước giảm và gồm cả nợ, nên chỉ gọi là *đã thu* khi không có hai phần ấy. */
export const cauDaThu = (p: PhanTien, due: number) => cauNoGiam(p) ? `Đã ${cauPhanTien(p)}` : `Đã thu ${tien(due)}`;

export function KhungThuTien({ tieuDe, phaiThu, laChu, ghiChuNo = false, khoa = false, nutGui = "Xác nhận đã thu", children, dong, gui }: {
  tieuDe: string; phaiThu: number; laChu: boolean; /** Đơn không bàn: có nợ thì cửa bắt ghi chú (ADR-089). */ ghiChuNo?: boolean; khoa?: boolean; nutGui?: string;
  children?: ReactNode; dong: () => void; /** Trả câu lỗi để ở lại ngăn, `null` khi xong. */ gui: (p: PhanTien) => Promise<string | null>;
}) {
  const id = useId();
  const chot = useRef(false);
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [o, setO] = useState({ mat: "", ck: "", no: "", tenNo: "", ghiChu: "", giam: "", tenGiam: "" });
  const doi = (k: keyof typeof o) => (e: ChangeEvent<HTMLInputElement>) => setO({ ...o, [k]: e.target.value });
  const coNo = docSo(o.no) > 0;
  const coGiam = laChu && docSo(o.giam) > 0;
  const tatCa = (k: "mat" | "ck") => setO({ ...o, mat: k === "mat" ? String(phaiThu) : "", ck: k === "ck" ? String(phaiThu) : "", no: "", tenNo: "", ghiChu: "" });
  async function bam() {
    if (chot.current) return;
    chot.current = true; setBan(true); setLoi(null);
    try {
      setLoi(await gui({
        cash_vnd: docSo(o.mat), transfer_vnd: docSo(o.ck), debt_vnd: docSo(o.no),
        ...(coNo ? { debtor_name: o.tenNo.trim(), ...(ghiChuNo ? { debt_note: o.ghiChu.trim() } : {}) } : {}),
        ...(coGiam ? { discount_vnd: docSo(o.giam), discount_customer_name: o.tenGiam.trim() } : {}),
      }));
    } finally { chot.current = false; setBan(false); }
  }
  const o1 = (k: keyof typeof o, nhan: string, so = true) => <Field key={k}>
    <FieldLabel htmlFor={`${id}-${k}`}>{nhan}</FieldLabel>
    <Input className="vh-o-nhap" id={`${id}-${k}`} inputMode={so ? "numeric" : undefined} autoComplete="off" value={o[k]} onChange={doi(k)} disabled={ban} />
  </Field>;
  return <NganDay open onOpenChange={(open) => { if (!open && !chot.current) dong(); }} className="trang-van-hanh"
    tieuDe={tieuDe} nhanChan="Thu tiền"
    chan={<><Button variant="outline" disabled={ban} onClick={dong}>Huỷ</Button>
      <Button className="vh-primary" disabled={ban || khoa} aria-busy={ban} onClick={() => void bam()}>{nutGui}</Button></>}>
    <p className="vh-thu-tong">Phải thu <b>{tien(phaiThu)}</b></p>
    {children}
    {phaiThu > 0 && <>
      <div className="vh-so-chon" role="group" aria-label="Trả một cách">
        <Button variant="outline" disabled={ban} aria-pressed={o.mat === String(phaiThu) && !o.ck && !o.no} onClick={() => tatCa("mat")}>Tất cả tiền mặt</Button>
        <Button variant="outline" disabled={ban} aria-pressed={o.ck === String(phaiThu) && !o.mat && !o.no} onClick={() => tatCa("ck")}>Tất cả chuyển khoản</Button>
      </div>
      <p className="vh-muted">Chia nhiều phần hay có giảm giá thì nhập từng ô; ba ô cộng lại phải bằng số phải thu sau giảm.</p>
      {o1("mat", "Tiền mặt (đồng)")}
      {o1("ck", "Chuyển khoản (đồng)")}
      {o1("no", "Cho nợ (đồng)")}
      {coNo && o1("tenNo", "Tên người nợ", false)}
      {coNo && ghiChuNo && o1("ghiChu", "Ghi chú khoản nợ", false)}
      {laChu && <>{o1("giam", "Giảm cả đơn (đồng) — chỉ chủ quán")}{coGiam && o1("tenGiam", "Tên khách được giảm", false)}</>}
    </>}
    {loi && <p role="alert">{loi}</p>}
  </NganDay>;
}
