"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { useApi } from "@/lib/api/provider";
import { call } from "@/lib/api/client";
import { cauSo } from "./dem-ban";
import { loiDuyetDon, loiThuTien, type BangVanHanh, type BanQuan, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { KhungThuTien } from "./khung-thu-tien";
import { nhanBan, tenBanHien } from "./nhan-ban";

type Phien = BangVanHanh["sessions"][number];
// Sau mỗi lần ghi chỉ invalidate rồi đọc lại (ADR-102): bảng bàn, trạng thái bàn, hàng chờ.
const khoaSauGhi = [["service-board"], ["dining-tables"], ["counter/queue"]] as const;
const gio = (p: Phien) => p.first_ordered_at ? Date.parse(p.first_ordered_at) : Infinity;

// VH3-05 (ADR-176, bản thử v3 bước 3): nhóm *Thu tiền* của Việc tiếp theo — bàn chờ thanh toán trước, bàn đủ món (còn thiếu cộng
// = 0, `session_status = serving`) chưa tính tiền sau, trong nhóm theo giờ gọi. Bàn còn thiếu không ở đây (nhóm Bàn đang phục vụ;
// nút Tính tiền của nó ở thẻ bàn, VH3-07). Bàn ghép một dòng.
export function phienCanThu(data?: BangVanHanh) {
  const hang = (p: Phien) => p.session_status === "awaiting_payment" ? 0 : 1;
  return (data?.sessions ?? []).filter((p) => p.session_status === "awaiting_payment"
    || (p.session_status === "serving" && p.items.every((i) => i.missing === 0)))
    .sort((a, b) => hang(a) - hang(b) || gio(a) - gio(b));
}

// T-512 (phần B của T-227): tính tiền → thu tiền (đóng phiên) → dọn bàn, ba cửa backend có sẵn. Số phải thu là
// served_amount_vnd backend trả (ADR-125: bằng due_vnd); FE không cộng trừ tiền, backend kiểm ba phần tiền.
// VH3-05: thôi là khối riêng; hook giữ cách ghi, nhóm Thu tiền và Dọn bàn của Việc tiếp theo dùng.
// VDB-04 A4, A5: bấm *Tính tiền* khi bàn còn lượt chưa duyệt hay món chưa ra thì hỏi trước (`NganHoiTinhTien`). Cửa đóng phiên huỷ mọi lượt chưa duyệt, nên
// không hỏi thì lượt khách vừa gửi mất mà không ai biết. `donCho` undefined là chưa đọc được hàng chờ: vẫn hỏi, nói rõ là chưa biết.
type DonCho = HangChoChuQuan["orders"][number];
export function useThuTien(laChu: boolean, donCho: DonCho[] | undefined) {
  const api = useApi();
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  const [bao, setBao] = useState("");
  const [thu, setThu] = useState<Phien | null>(null);
  const [hoi, setHoi] = useState<Phien | null>(null);
  const donCua = (p: Phien) => donCho?.filter((d) => p.tables.some((b) => b.dining_table_id === d.dining_table_id));
  const docLai = () => Promise.allSettled(khoaSauGhi.map((queryKey) => qc.invalidateQueries({ queryKey })));
  async function ghi(lam: () => Promise<string>) {
    if (chot.current) return;
    chot.current = true; setDangGhi(true); setBao("");
    try { setBao(await lam()); await docLai(); } finally { chot.current = false; setDangGhi(false); }
  }
  async function goiTinhTien(p: Phien) {
    const r = await call(api.POST("/table-sessions/{table_session_id}/bill-request", { params: { path: { table_session_id: p.table_session_id } } }));
    return r.ok ? `${nhanBan(p)} chờ thanh toán: phải thu ${tien(r.data.due_vnd)}.` : loiThuTien(r.failure);
  }
  const tinhTien = async (p: Phien) => {
    if (chot.current) return;
    if (donCua(p)?.length !== 0 || p.items.some((i) => i.missing > 0)) { setBao(""); setHoi(p); return; }
    await ghi(() => goiTinhTien(p));
  };
  // Gửi từng lượt một, một lượt lỗi là dừng: chưa từ chối hết thì chưa tính tiền.
  const duyetHet = (p: Phien, ds: DonCho[]) => ghi(async () => {
    for (const d of ds) {
      const r = await call(api.POST("/orders/{sales_order_id}/approval", { params: { path: { sales_order_id: d.sales_order_id } } }));
      if (!r.ok) return `Chưa duyệt được đơn ${d.sales_order_id}. ${loiDuyetDon(r.failure)}`;
    }
    return `Đã duyệt ${ds.map((d) => `đơn ${d.sales_order_id}`).join(", ")}. ${nhanBan(p)} chờ ra món, chưa tính tiền.`;
  });
  const boRoiTinh = (p: Phien, ds: DonCho[]) => ghi(async () => {
    for (const d of ds) {
      const r = await call(api.POST("/orders/{sales_order_id}/rejection", { params: { path: { sales_order_id: d.sales_order_id } } }));
      if (!r.ok) return `Chưa từ chối được đơn ${d.sales_order_id}, nên chưa tính tiền ${nhanBan(p)}. ${loiDuyetDon(r.failure)}`;
    }
    return goiTinhTien(p);
  });
  const daDon = (b: BanQuan) => ghi(async () => {
    const r = await call(api.POST("/dining-tables/{dining_table_id}/cleaning", { params: { path: { dining_table_id: b.dining_table_id } } }));
    return r.ok ? `${tenBanHien(b.label)} đã dọn, bàn trống lại.` : loiThuTien(r.failure);
  });
  const moThu = (p: Phien) => { setBao(""); setThu(p); };
  const ngan = hoi ? <NganHoiTinhTien phien={hoi} don={donCua(hoi)} dangGhi={dangGhi} dong={() => setHoi(null)}
    duyet={() => { void duyetHet(hoi, donCua(hoi) ?? []).finally(() => setHoi(null)); }}
    tinhLuon={() => { void boRoiTinh(hoi, donCua(hoi) ?? []).finally(() => setHoi(null)); }} />
    : thu && <NganThuTien phien={thu} donMoi={donCua(thu)?.length} laChu={laChu} dong={() => setThu(null)} xong={(c) => { setThu(null); setBao(c); void docLai(); }} />;
  return { dangGhi, bao, tinhTien, daDon, moThu, ngan };
}

function NganHoiTinhTien({ phien, don, dangGhi, dong, duyet, tinhLuon }: { phien: Phien; don: DonCho[] | undefined; dangGhi: boolean; dong: () => void; duyet: () => void; tinhLuon: () => void }) {
  const con = phien.items.some((i) => i.missing > 0) ? cauSo(phien.items, "missing") : "", co = don && don.length > 0;
  return <NganDay open onOpenChange={(open) => { if (!open && !dangGhi) dong(); }} className="trang-van-hanh" tieuDe={`${nhanBan(phien)} · tính tiền`}>
    {!don && <p role="alert">Chưa đọc được đơn chờ duyệt, nên chưa biết khách có vừa gửi thêm món không. Tính tiền lúc này có thể bỏ mất lượt ấy.</p>}
    {co && <><p><b>Còn {don.length} lượt khách gửi mà quán chưa trả lời.</b></p>
      <ul>{don.map((d) => <li key={d.sales_order_id}>Đơn {d.sales_order_id}: {d.lines.map((l) => `${l.quantity} ${l.item_name.toLowerCase()}`).join(", ")}</li>)}</ul></>}
    {con && <p>Còn {con} chưa ra. Tính tiền thì phần ấy bị bỏ, bếp dừng làm và không thu tiền phần ấy.</p>}
    <div className="vh-hoi-nut" role="group" aria-label="Chọn cách làm">
      {co ? <Button className="vh-primary" disabled={dangGhi} aria-busy={dangGhi} onClick={duyet}>Duyệt rồi chờ ra món</Button>
        : <Button className="vh-primary" disabled={dangGhi} onClick={dong}>{con ? "Chờ ra món" : "Chưa tính tiền"}</Button>}
      <Button variant="outline" disabled={dangGhi} aria-busy={dangGhi} onClick={tinhLuon}>{co ? "Không nhận, tính tiền luôn" : con ? `Bỏ ${con}, tính tiền luôn` : "Vẫn tính tiền"}</Button>
    </div>
  </NganDay>;
}
function NganThuTien({ phien, donMoi, laChu, dong, xong }: { phien: Phien; donMoi: number | undefined; laChu: boolean; dong: () => void; xong: (s: string) => void }) {
  const api = useApi();
  return <KhungThuTien tieuDe={`${nhanBan(phien)} · thu tiền`} phaiThu={phien.served_amount_vnd} laChu={laChu} khoa={!!donMoi} dong={dong} gui={async (p) => {
    const r = await call(api.POST("/table-sessions/{table_session_id}/closing", { params: { path: { table_session_id: phien.table_session_id } }, body: p }));
    if (!r.ok) return loiThuTien(r.failure);
    xong(`Đã thu ${tien(r.data.due_vnd)} và đóng ${nhanBan(phien)}. Bàn đang chờ dọn.`);
    return null;
  }}>
    {donMoi === undefined && <p role="alert">Chưa đọc được đơn chờ duyệt. Thu tiền lúc này có thể bỏ mất lượt khách vừa gửi thêm.</p>}
    {!!donMoi && <p role="alert">Khách vừa gửi thêm {donMoi} lượt chưa duyệt. Hãy đóng ngăn này, trả lời lượt ấy rồi tính tiền lại.</p>}
    {phien.items.some((i) => i.missing > 0) && <p className="vh-muted">Bàn còn món chưa ra. Thu tiền sẽ huỷ phần chưa ra, bếp dừng làm; hoá đơn chỉ thu phần đã ra.</p>}
  </KhungThuTien>;
}
