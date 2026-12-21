"use client";

// Khối *Địa chỉ giao* (TKK-03, ADR-156 điểm 8): sổ tối đa 5, thêm · sửa · bỏ · đặt mặc định; đủ 5 thì nút thêm khoá kèm
// lời; bỏ hỏi lại kèm tên. Sau mỗi lần ghi đọc lại sổ và phiên (bộ giao của phiên đọc từ địa chỉ mặc định).
import { useRef, useState, type ChangeEvent } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { call } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import { loiTaiKhoan } from "@/lib/auth/messages";
import { useChuyenDangNhap } from "@/lib/khach/session";
import { LoiDocKhach } from "../khung";
import { TRAN_DIA_CHI, useDocLai, useGui, useSoDiaChi, type DiaChi, type HoSo } from "./du-lieu";
import { HopHoiLai, NganSua, ONhap } from "./manh-form";

const O = ["label", "recipient_name", "recipient_phone", "address"] as const;
type Mau = Record<(typeof O)[number], string>;
export function SoDiaChi({ p, bao }: { p: HoSo; bao: (text: string) => void }) {
  const api = useApi();
  const so = useSoDiaChi(true);
  const docLai = useDocLai();
  const g = useGui();
  const [ngan, setNgan] = useState<{ dc: DiaChi | null } | null>(null);
  const [mau, setMau] = useState<Mau>({ label: "", recipient_name: "", recipient_phone: "", address: "" });
  const [hoiBo, setHoiBo] = useState(false);
  const khoaMacDinh = useRef(false);
  const [dangDat, setDangDat] = useState<number | null>(null);
  useChuyenDangNhap(g.hetPhienRoi);

  const ds = so.data ?? [];
  const day = ds.length >= TRAN_DIA_CHI;
  const mo = (dc: DiaChi | null) => {
    g.xoaLoi();
    setMau(dc ? { label: dc.label, recipient_name: dc.recipient_name ?? "", recipient_phone: dc.recipient_phone, address: dc.address }
      : { label: "", recipient_name: "", recipient_phone: p.phone ?? "", address: "" });
    setNgan({ dc });
  };
  const dong = () => { setNgan(null); setHoiBo(false); };
  const xong = async (text: string) => {
    const loi = await docLai(true);
    dong(); bao(loi ? `${text} Chưa đọc lại được sổ địa chỉ — bấm Đọc lại.` : text);
  };
  const luu = () => {
    const v = { label: mau.label.trim(), recipient_name: mau.recipient_name.trim(), recipient_phone: mau.recipient_phone.trim(), address: mau.address.trim() };
    const loi: Record<string, string> = {};
    if (!v.label) loi.label = "Đặt một tên gợi nhớ.";
    if (!v.recipient_phone) loi.recipient_phone = "Gõ số điện thoại người nhận.";
    if (!v.address) loi.address = "Gõ địa chỉ giao.";
    if (Object.keys(loi).length) { g.setLoiO(loi); return; }
    const body = { ...v, recipient_name: v.recipient_name || null };
    const dc = ngan?.dc;
    if (dc) {
      void g.gui(() => call(api.PUT("/customer-accounts/current/delivery-addresses/{delivery_address_id}",
        { params: { path: { delivery_address_id: dc.delivery_address_id } }, body })), O, () => xong(`Đã lưu địa chỉ ${v.label}.`));
    } else {
      void g.gui(() => call(api.POST("/customer-accounts/current/delivery-addresses", { body })), O, () => xong(`Đã thêm địa chỉ ${v.label}.`));
    }
  };
  const bo = () => {
    const dc = ngan?.dc; if (!dc) return;
    void g.gui(() => call(api.POST("/customer-accounts/current/delivery-addresses/{delivery_address_id}/removal",
      { params: { path: { delivery_address_id: dc.delivery_address_id } } })), [], () => xong(`Đã bỏ địa chỉ ${dc.label}.`));
  };
  async function datMacDinh(dc: DiaChi) {
    if (khoaMacDinh.current) return;
    khoaMacDinh.current = true; setDangDat(dc.delivery_address_id);
    try {
      const r = await call(api.POST("/customer-accounts/current/delivery-addresses/{delivery_address_id}/default",
        { params: { path: { delivery_address_id: dc.delivery_address_id } } }));
      if (!r.ok) { bao(loiTaiKhoan(r.failure)); return; }
      const loi = await docLai(true);
      bao(loi ? `${dc.label} là địa chỉ mặc định. Chưa đọc lại được sổ — bấm Đọc lại.` : `${dc.label} là địa chỉ mặc định.`);
    } finally { khoaMacDinh.current = false; setDangDat(null); }
  }
  const dat = (k: (typeof O)[number]) => (e: ChangeEvent<HTMLInputElement>) => setMau({ ...mau, [k]: e.target.value });
  const dangSua = ngan?.dc;
  return <section aria-labelledby="tk-h-dia-chi" data-component="SoDiaChi">
    <div className="tk-muc-hang"><h2 id="tk-h-dia-chi" className="tk-muc">Địa chỉ giao</h2>
      {so.data && <span className="tk-dem">{ds.length}/{TRAN_DIA_CHI} địa chỉ</span>}</div>
    {so.isPending && <p role="status" className="tk-phu">Đang tải sổ địa chỉ…</p>}
    {so.error && <LoiDocKhach error={so.error} docLai={() => void so.refetch()} readAt={so.dataUpdatedAt || undefined} />}
    {so.data && (ds.length ? ds.map((dc) => <article key={dc.delivery_address_id} className="tk-dia-chi" data-mac-dinh={dc.is_default ? "" : undefined}
      aria-label={`Địa chỉ ${dc.label}`}>
      <div className="tk-dia-chi-dau"><h3>{dc.label}</h3>{dc.is_default && <Badge className="tk-mac-dinh">Mặc định</Badge>}</div>
      <p className="tk-phu">{dc.recipient_name ? `${dc.recipient_name} · ` : ""}{dc.recipient_phone}</p>
      <p>{dc.address}</p>
      <div className="tk-dia-chi-nut">
        <Button variant="outline" aria-label={`Sửa địa chỉ ${dc.label}`} onClick={() => mo(dc)}>Sửa</Button>
        {!dc.is_default && <Button variant="ghost" disabled={dangDat !== null} aria-label={`Đặt ${dc.label} làm mặc định`}
          onClick={() => void datMacDinh(dc)}>{dangDat === dc.delivery_address_id ? "Đang đặt…" : "Đặt mặc định"}</Button>}
      </div>
    </article>) : <div className="tk-trong-khoi"><p><b>Chưa có địa chỉ nào</b></p>
      <p className="tk-phu">Thêm địa chỉ để lần sau đặt giao tận nơi không phải gõ lại.</p></div>)}
    {so.data && <>
      <button type="button" className="tk-them" disabled={day} aria-describedby="tk-them-goi-y" onClick={() => mo(null)}>
        <Plus aria-hidden="true" />Thêm địa chỉ</button>
      <p id="tk-them-goi-y" className="tk-phu tk-them-goi-y">{day ? "Đã đủ 5 địa chỉ. Bỏ bớt một địa chỉ để thêm địa chỉ mới."
        : "Địa chỉ mặc định được điền sẵn khi đặt giao tận nơi."}</p>
    </>}
    <NganSua id="tk-form-dia-chi" open={ngan !== null && !hoiBo} dong={dong} tieuDe={dangSua ? "Sửa địa chỉ" : "Thêm địa chỉ"}
      nhanGui={dangSua ? "Lưu địa chỉ" : "Thêm địa chỉ"} dangGui={g.dangGui} loiChung={g.loiChung} onSubmit={luu}
      moTa={dangSua ? "Đơn đã đặt trước đó giữ địa chỉ cũ của riêng đơn." : ds.length ? undefined : "Địa chỉ đầu tiên tự thành địa chỉ mặc định."}>
      <ONhap id="label" nhan="Tên gợi nhớ" value={mau.label} toiDa={40} goiY="Ví dụ: Nhà, Cơ quan" onChange={dat("label")} loi={g.loiO.label} />
      <ONhap id="recipient_name" nhan="Tên người nhận" tuyChon autoComplete="name" value={mau.recipient_name} toiDa={100}
        onChange={dat("recipient_name")} loi={g.loiO.recipient_name} />
      <ONhap id="recipient_phone" nhan="Số điện thoại người nhận" type="tel" inputMode="tel" autoComplete="tel" value={mau.recipient_phone}
        onChange={dat("recipient_phone")} loi={g.loiO.recipient_phone} />
      <ONhap id="address" nhan="Địa chỉ giao" autoComplete="street-address" value={mau.address} toiDa={300} goiY="Số nhà, ngõ, đường, phường"
        onChange={dat("address")} loi={g.loiO.address} />
      {dangSua && <button type="button" className="tk-bo" disabled={g.dangGui} onClick={() => setHoiBo(true)}>Bỏ địa chỉ này</button>}
    </NganSua>
    <HopHoiLai open={hoiBo && !!dangSua} tieuDe={`Bỏ địa chỉ “${dangSua?.label ?? ""}”?`} giu="Giữ địa chỉ" lam="Bỏ địa chỉ" dangGui={g.dangGui}
      moTa={dangSua?.is_default && ds.length > 1 ? "Đây là địa chỉ mặc định. Sau khi bỏ, địa chỉ thêm sớm nhất còn lại thành mặc định."
        : "Địa chỉ này không còn hiện khi đặt món."}
      onGiu={() => setHoiBo(false)} onLam={() => { setHoiBo(false); bo(); }} />
  </section>;
}
