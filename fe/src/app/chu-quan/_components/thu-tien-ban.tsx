"use client";

import { useId, useRef, useState, type ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { useApi } from "@/lib/api/provider";
import { call, type ApiFailure } from "@/lib/api/client";
import { useBanQuan, loiThuTien, loiVanHanh, type BangVanHanh, type BanQuan } from "./du-lieu-van-hanh";
import { nhanBan, tenBanHien } from "./nhan-ban";

type Phien = BangVanHanh["sessions"][number];
// Sau mỗi lần ghi chỉ invalidate rồi đọc lại (ADR-102): bảng bàn, trạng thái bàn, hàng chờ.
const khoaSauGhi = [["service-board"], ["dining-tables"], ["counter/queue"]] as const;
// Ô tiền nhận chữ số; dấu chấm, khoảng trắng bị bỏ. Rỗng ⇒ 0. Chỉ đọc số người gõ, không tính.
const docSo = (s: string) => Number(s.replace(/\D/g, "") || "0");
const minBan = (p: Phien) => Math.min(...p.tables.map((t) => t.dining_table_id));

// T-512 (phần B của T-227): tính tiền → thu tiền (đóng phiên) → dọn bàn, ba cửa backend có sẵn. Số phải thu là
// served_amount_vnd backend trả (ADR-125: bằng due_vnd); FE không cộng trừ tiền, backend kiểm ba phần tiền.
export function KhoiThuTien({ data, duocGhi, laChu }: { data: BangVanHanh; duocGhi: boolean; laChu: boolean }) {
  const api = useApi();
  const qc = useQueryClient();
  const ban = useBanQuan();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  const [bao, setBao] = useState("");
  const [thu, setThu] = useState<Phien | null>(null);
  const phien = data.sessions.filter((p) => p.session_status === "serving" || p.session_status === "awaiting_payment").sort((a, b) => minBan(a) - minBan(b));
  const choDon = ban.data?.tables.filter((b) => b.state === "needs_cleaning") ?? [];
  const docLai = () => Promise.allSettled(khoaSauGhi.map((queryKey) => qc.invalidateQueries({ queryKey })));
  async function ghi(lam: () => Promise<string>) {
    if (chot.current) return;
    chot.current = true; setDangGhi(true); setBao("");
    try { setBao(await lam()); await docLai(); } finally { chot.current = false; setDangGhi(false); }
  }
  const tinhTien = (p: Phien) => ghi(async () => {
    const r = await call(api.POST("/table-sessions/{table_session_id}/bill-request", { params: { path: { table_session_id: p.table_session_id } } }));
    return r.ok ? `${nhanBan(p)} chờ thanh toán: phải thu ${tien(r.data.due_vnd)}.` : loiThuTien(r.failure);
  });
  const daDon = (b: BanQuan) => ghi(async () => {
    const r = await call(api.POST("/dining-tables/{dining_table_id}/cleaning", { params: { path: { dining_table_id: b.dining_table_id } } }));
    return r.ok ? `${tenBanHien(b.label)} đã dọn, bàn trống lại.` : loiThuTien(r.failure);
  });
  const rong = !phien.length && !choDon.length;
  return <section id="vh-thu-tien" aria-label="Thu tiền và dọn bàn" className="vh-card vh-khoi space-y-2">
    <div className="vh-sec-head"><h2>Thu tiền và dọn bàn</h2></div>
    {rong && !ban.isPending && <p className="vh-muted">Chưa có bàn cần tính tiền hay dọn.</p>}
    {ban.isError && <p role="alert">Chưa đọc được bàn chờ dọn. {loiVanHanh(ban.error as unknown as ApiFailure)}</p>}
    {!!(phien.length || choDon.length) && <ul className="vh-rows vh-thu" aria-label="Bàn cần tính tiền hay dọn">
      {phien.map((p) => {
        const cho = p.session_status === "awaiting_payment";
        const thieu = p.items.some((i) => i.missing > 0);
        return <li key={`p-${p.table_session_id}`}>
          <div className="min-w-0"><b>{nhanBan(p)}</b>{cho && <span className="vh-badge warn">◆ Chờ thanh toán</span>}
            <small>{cho ? "Phải thu" : "Bánh đã ra"} {tien(p.served_amount_vnd)}{thieu && " · còn món chưa ra"}</small></div>
          <span className="r">
            {duocGhi && (cho
              ? <Button className="vh-primary vh-sm" disabled={dangGhi} aria-label={`Thu tiền ${nhanBan(p)}`} onClick={() => { setBao(""); setThu(p); }}>Thu tiền</Button>
              : <Button variant="outline" className="vh-sm" disabled={dangGhi} aria-label={`Tính tiền ${nhanBan(p)}`} onClick={() => void tinhTien(p)}>Tính tiền</Button>)}
          </span>
        </li>;
      })}
      {choDon.map((b) => <li key={`b-${b.dining_table_id}`}>
        <div className="min-w-0"><b>{tenBanHien(b.label)}</b><span className="vh-badge cleaning">△ Chờ dọn</span><small>Khách đã đi, bàn chưa dọn</small></div>
        <span className="r">
          {duocGhi && <Button variant="outline" className="vh-sm" disabled={dangGhi} aria-label={`Đã dọn ${tenBanHien(b.label)}`} onClick={() => void daDon(b)}>Đã dọn</Button>}</span>
      </li>)}
    </ul>}
    {bao && <p role="status" aria-label="Kết quả thu tiền">{bao}</p>}
    {thu && <NganThuTien phien={thu} laChu={laChu} dong={() => setThu(null)} xong={(s) => { setThu(null); setBao(s); void docLai(); }} />}
  </section>;
}

function NganThuTien({ phien, laChu, dong, xong }: { phien: Phien; laChu: boolean; dong: () => void; xong: (s: string) => void }) {
  const api = useApi();
  const id = useId();
  const chot = useRef(false);
  const [ban, setBan] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [o, setO] = useState({ mat: "", ck: "", no: "", tenNo: "", giam: "", tenGiam: "" });
  const doi = (k: keyof typeof o) => (e: ChangeEvent<HTMLInputElement>) => setO({ ...o, [k]: e.target.value });
  const phaiThu = phien.served_amount_vnd;
  const coNo = docSo(o.no) > 0;
  const coGiam = laChu && docSo(o.giam) > 0;
  const thieu = phien.items.some((i) => i.missing > 0);
  const tatCa = (k: "mat" | "ck") => setO({ ...o, mat: k === "mat" ? String(phaiThu) : "", ck: k === "ck" ? String(phaiThu) : "", no: "", tenNo: "" });
  async function gui() {
    if (chot.current) return;
    chot.current = true; setBan(true); setLoi(null);
    try {
      const r = await call(api.POST("/table-sessions/{table_session_id}/closing", {
        params: { path: { table_session_id: phien.table_session_id } },
        body: {
          cash_vnd: docSo(o.mat), transfer_vnd: docSo(o.ck), debt_vnd: docSo(o.no),
          ...(coNo ? { debtor_name: o.tenNo.trim() } : {}),
          ...(coGiam ? { discount_vnd: docSo(o.giam), discount_customer_name: o.tenGiam.trim() } : {}),
        },
      }));
      if (r.ok) xong(`Đã thu ${tien(r.data.due_vnd)} và đóng ${nhanBan(phien)}. Bàn đang chờ dọn.`);
      else setLoi(loiThuTien(r.failure));
    } finally { chot.current = false; setBan(false); }
  }
  const o1 = (k: keyof typeof o, nhan: string, so = true) => <Field key={k}>
    <FieldLabel htmlFor={`${id}-${k}`}>{nhan}</FieldLabel>
    <Input className="vh-o-nhap" id={`${id}-${k}`} inputMode={so ? "numeric" : undefined} autoComplete="off" value={o[k]} onChange={doi(k)} disabled={ban} />
  </Field>;
  return <NganDay open onOpenChange={(open) => { if (!open && !chot.current) dong(); }} className="trang-van-hanh"
    tieuDe={`${nhanBan(phien)} · thu tiền`} nhanChan="Thu tiền"
    chan={<><Button variant="outline" disabled={ban} onClick={dong}>Huỷ</Button>
      <Button className="vh-primary" disabled={ban} aria-busy={ban} onClick={() => void gui()}>Xác nhận đã thu</Button></>}>
    <p className="vh-thu-tong">Phải thu <b>{tien(phaiThu)}</b></p>
    {thieu && <p className="vh-muted">Bàn còn món chưa ra. Thu tiền sẽ huỷ phần chưa ra, bếp dừng làm; hoá đơn chỉ thu phần đã ra.</p>}
    <div className="vh-so-chon" role="group" aria-label="Trả một cách">
      <Button variant="outline" disabled={ban} aria-pressed={o.mat === String(phaiThu) && !o.ck && !o.no} onClick={() => tatCa("mat")}>Tất cả tiền mặt</Button>
      <Button variant="outline" disabled={ban} aria-pressed={o.ck === String(phaiThu) && !o.mat && !o.no} onClick={() => tatCa("ck")}>Tất cả chuyển khoản</Button>
    </div>
    <p className="vh-muted">Chia nhiều phần hay có giảm giá thì nhập từng ô; ba ô cộng lại phải bằng số phải thu sau giảm.</p>
    {o1("mat", "Tiền mặt (đồng)")}
    {o1("ck", "Chuyển khoản (đồng)")}
    {o1("no", "Cho nợ (đồng)")}
    {coNo && o1("tenNo", "Tên người nợ", false)}
    {laChu && <>{o1("giam", "Giảm cả đơn (đồng) — chỉ chủ quán")}{coGiam && o1("tenGiam", "Tên khách được giảm", false)}</>}
    {loi && <p role="alert">{loi}</p>}
  </NganDay>;
}
