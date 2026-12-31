"use client";

import { useRef, useState, type ReactNode } from "react";
import { Check, QrCode, ShoppingBag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import type { ApiFailure } from "@/lib/api/client";
import { chiaBoQuen } from "./buoc-ban";
import { NhomCanGoiLai } from "./can-goi-lai";
import { demBanh, type ThuVanHanh } from "./cot-van-hanh";
import { NutAnHien, chuLuaChon, gioPhut } from "./dem-ban";
import { NhomDonDangLam, chuLuc } from "./don-gap";
import { loiVanHanh, useBanQuan, useCanGoiLai, useHangChoChuQuan, type BangVanHanh, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { tenBanHien } from "./nhan-ban";
import { useThuTien } from "./thu-tien-ban";
import { useTraLoiDon } from "./tra-loi-don";

// VDB-08 (ADR-188 điểm 2; sửa ADR-176 điểm 1): khối *Việc tiếp theo* chỉ còn khách cần gọi lại và đơn web. Mọi việc của bàn ở thẻ bàn (tung-ban.tsx).
type Phien = BangVanHanh["sessions"][number];
export type ThuThem = { k: string; ten: string; gon: string; hang: string; phu: string; ban: string; items: ThuVanHanh[] };
export const theoGioNhan = (a: { created_at: string }, b: { created_at: string }) => Date.parse(a.created_at) - Date.parse(b.created_at);
const tenKenh = (don: HangChoChuQuan["orders"][number], tenBan: (id: number | null) => string | undefined) =>
  don.channel_code === "qr_table" ? tenBanHien(tenBan(don.dining_table_id) ?? (don.dining_table_id == null ? "" : `#${don.dining_table_id}`)) : don.channel_code === "delivery" ? "Giao tận nơi" : "Khách đến lấy";
function BieuTuongKenh({ kenh }: { kenh: string }) {
  const Icon = kenh === "qr_table" ? QrCode : kenh === "delivery" ? Truck : ShoppingBag;
  return <Icon aria-hidden="true" className="vh-kenh" />;
}
type DonCho = HangChoChuQuan["orders"][number];
const monGon = (don: DonCho) => don.lines.map((d) => [d.quantity, d.item_name.toLowerCase(), chuLuaChon(d.options)].filter(Boolean).join(" ")).join(" · ");
function NutCongThu({ id, bat, doi }: { id: number; bat: boolean; doi: () => void }) {
  return <Button variant="outline" className="vh-nut-thu" aria-pressed={bat} aria-label={`Cộng thử đơn ${id}`} onClick={doi}>{bat && <Check aria-hidden="true" />}Cộng thử</Button>;
}
function TheDon({ don, readAt, tenBan, duocGhi, dangGhi, duyet, tuChoi, nutThu }: {
  don: DonCho; readAt: string | undefined; tenBan: (id: number | null) => string | undefined; duocGhi: boolean; dangGhi: boolean; duyet: () => void; tuChoi: () => void; nutThu?: ReactNode;
}) {
  return <article aria-label={`Đơn ${don.sales_order_id}`} className="vh-don">
    <div className="vh-don-head"><BieuTuongKenh kenh={don.channel_code} /><h3>Đơn {don.sales_order_id} · {tenKenh(don, tenBan)}</h3><span className="vh-badge warn">◆ Chờ duyệt</span></div>
    <p className="vh-need-sub">Nhận lúc <time dateTime={don.created_at}>{gioPhut(don.created_at)}</time>{don.customer_needed_at && <> · Hẹn <b>{chuLuc(don.customer_needed_at, readAt)}</b></>}{don.customer_phone && <> · Số liên hệ <span className="so">{don.customer_phone}</span></>}</p>
    <ul className="vh-don-mon">{don.lines.map((d, i) => <li key={i}><b>{d.quantity}</b>{[d.item_name, chuLuaChon(d.options)].filter(Boolean).join(" ")}</li>)}</ul>
    <p className="vh-don-tong"><span>Tổng đơn</span><b>{tien(don.total_vnd)}</b></p>
    {duocGhi && <div className="vh-act2">
      <Button variant="outline" disabled={dangGhi} aria-label={`Từ chối đơn ${don.sales_order_id}`} onClick={tuChoi}>Từ chối</Button>
      <Button className="vh-primary" disabled={dangGhi} aria-label={`Duyệt đơn ${don.sales_order_id}`} onClick={duyet}>Duyệt đơn</Button>
    </div>}
    {nutThu && <div className="vh-don-thu">{nutThu}</div>}
  </article>;
}
// Một câu cho cả dòng kết quả ở đầu khối và đầu ngăn Đơn chờ duyệt, để hai nơi không nói hai số.
export function CauCongThu({ serving, thu }: { serving: Phien[]; thu: ThuThem[] }) {
  const truoc = demBanh(serving.flatMap((p) => p.items), "missing"), them = demBanh(thu.flatMap((t) => t.items), "missing");
  return thu.length ? <>Cộng thử {thu.map((t) => t.gon).join(", ")}: bếp thiếu từ <b>{truoc}</b> lên <b>{truoc + them}</b> (+{them}).</>
    : <>Bếp đang thiếu <b>{truoc}</b> cái. Chạm Cộng thử ở một đơn có bàn để xem tổng thiếu nếu nhận đơn ấy.</>;
}
export function KetQuaCongThu({ serving, thu, boChon }: { serving: Phien[]; thu: ThuThem[]; boChon: () => void }) {
  if (!thu.length) return <div className="vh-viec-thu" role="status" />;
  return <div className="vh-viec-thu" role="status">
    <p><CauCongThu serving={serving} thu={thu} /></p>
    <div className="vh-act2"><a className="vh-hop" href="#vh-bep">Xem Bếp cần làm</a><Button variant="outline" className="vh-sm" onClick={boChon}>Bỏ cộng thử</Button></div>
  </div>;
}
// Bảng bàn chưa đọc được thì không có thẻ nào, mà trạng thái chờ dọn đọc ở cửa khác: giữ chỗ bấm *Đã dọn* ở đây tới khi có thẻ (A3, A6).
function DonBanKhiChuaCoThe() {
  const ban = useBanQuan(), dd = useThuTien(false, () => undefined);
  const cho = ban.data?.tables.filter((b) => b.state === "needs_cleaning") ?? [];
  return <>{cho.length > 0 && <div role="group" aria-label="Bàn chờ dọn" className="vh-hd">{cho.map((b) => <Button key={b.dining_table_id} variant="outline" disabled={dd.dangGhi} aria-label={`Đã dọn ${tenBanHien(b.label)}`} onClick={() => void dd.daDon(b)}>Đã dọn {tenBanHien(b.label)}</Button>)}</div>}{dd.bao && <p role="status" aria-label="Kết quả dọn bàn">{dd.bao}</p>}</>;
}
export function ViecTiepTheo({ data, thu, chonDon, doiDon, duocGhi, laChu }: {
  data?: BangVanHanh; thu: ThuThem[]; chonDon: number[]; doiDon: (ids: number[]) => void; duocGhi: boolean; laChu: boolean;
}) {
  const hang = useHangChoChuQuan();
  const [bao, setBao] = useState("");
  const tra = useTraLoiDon(setBao);
  const [moNgan, setMoNgan] = useState(false);
  // Ngăn có thể mở lại sau khi Từ chối, lúc ấy phần tử có focus đã mất; đóng ngăn luôn trả focus về nút *Xem chi tiết từng đơn*.
  const nutChiTiet = useRef<HTMLButtonElement>(null);
  const [moKhoi, setMoKhoi] = useState(true), [moDuyet, setMoDuyet] = useState(true), [moLam, setMoLam] = useState(true), [moGoi, setMoGoi] = useState(true);
  const goiLai = useCanGoiLai(duocGhi);
  const canGoi = duocGhi ? goiLai.data ?? [] : [];
  const ban = useBanQuan();
  // VH3-11: bảng phục vụ lỗi hay chưa có phiên của bàn thì tra nhãn ở /dining-tables (đã đọc sẵn cho nhóm Dọn bàn), không hiện mã bàn.
  const tenBan = (id: number | null) => (data?.sessions.flatMap((p) => p.tables).find((b) => b.dining_table_id === id)
    ?? ban.data?.tables.find((b) => b.dining_table_id === id))?.label;
  // VDB-04 A3: bàn bỏ quên từ hôm trước không vào số bếp phải làm; việc của nó ở thẻ bàn (khung đỏ).
  const serving = data ? chiaBoQuen(data).nay.filter((p) => p.service_group === "serving") : [];
  // VDB-08 (ADR-188 điểm 2): lượt của bàn đã có thẻ thì chỉ trả lời ở thẻ. Chưa có thẻ (bảng bàn lỗi, phiên chưa vào bảng) thì vẫn duyệt được ở đây (T-334).
  const coThe = new Set(data?.sessions.flatMap((p) => p.tables.map((b) => b.dining_table_id)));
  const don = (hang.data?.orders ?? []).filter((d) => d.dining_table_id === null || !coThe.has(d.dining_table_id)).sort(theoGioNhan);
  const dangLam = hang.data?.active_orders ?? [];
  const boQuen = data ? new Set(chiaBoQuen(data).cu.flatMap((x) => x.phien.tables.map((b) => b.dining_table_id))) : null;
  const coThu = (d: DonCho) => !!data && d.dining_table_id != null;
  const nutThu = (d: DonCho) => {
    const id = d.sales_order_id, bat = chonDon.includes(id);
    return coThu(d) ? <NutCongThu id={id} bat={bat} doi={() => doiDon(bat ? chonDon.filter((x) => x !== id) : [...chonDon, id])} /> : null;
  };
  const nDonThu = don.filter((d) => coThu(d) && chonDon.includes(d.sales_order_id)).length;
  const tenDon = (d: DonCho) => `đơn ${d.sales_order_id}`;
  // Từ chối mở từ ngăn Đơn chờ duyệt thì xong (giữ hay từ chối) quay về ngăn.
  const tuChoi = (d: DonCho, tuNgan: boolean) => { if (tuNgan) setMoNgan(false); tra.tuChoi({ id: d.sales_order_id, ten: tenDon(d), sau: tuNgan ? () => setMoNgan(true) : undefined }); };
  const soNhom = [canGoi, don, dangLam].filter((x) => x.length).length;
  const the = (d: DonCho, tuNgan: boolean) => <TheDon key={d.sales_order_id} don={d} readAt={hang.data?.read_at} tenBan={tenBan} duocGhi={duocGhi} dangGhi={tra.dangGhi}
    duyet={() => tra.duyet(d.sales_order_id, tenDon(d))} tuChoi={() => tuChoi(d, tuNgan)} nutThu={nutThu(d)} />;
  return <section id="vh-viec" aria-label="Việc tiếp theo" className="vh-card space-y-2 vh-khoi" tabIndex={-1}>
    <div className="vh-sec-head"><h2>Việc tiếp theo{soNhom > 0 && <span className="vh-muted"> · {soNhom}</span>}</h2>
      <NutAnHien mo={moKhoi} doi={() => setMoKhoi(!moKhoi)} ten="việc tiếp theo" vung="vh-viec-than" /></div>
    {bao && <p role="status">{bao}</p>}
    <div id="vh-viec-than" hidden={!moKhoi}>
      {!data && duocGhi && <DonBanKhiChuaCoThe />}
      {hang.isPending && <p role="status">Đang đọc đơn chờ…</p>}
      {hang.isError && <p role="alert">Chưa đọc được đơn chờ. {loiVanHanh(hang.error as unknown as ApiFailure)} <Button variant="outline" onClick={() => void hang.refetch()}>Đọc lại đơn chờ</Button></p>}
      {duocGhi && goiLai.isPending && <p role="status">Đang đọc đơn cần gọi lại…</p>}
      {duocGhi && goiLai.isError && <p role="alert">Chưa đọc được đơn cần gọi lại. {loiVanHanh(goiLai.error as unknown as ApiFailure)} <Button variant="outline" onClick={() => void goiLai.refetch()}>Đọc lại đơn cần gọi</Button></p>}
      {duocGhi && goiLai.data?.length === 0 && <p className="vh-muted">Không có đơn cần gọi lại.</p>}
      {hang.data && !soNhom && <p className="vh-muted">Không có việc chờ.</p>}
      {soNhom > 0 && <ul className="vh-viec">
        {canGoi.length > 0 && <NhomCanGoiLai muc={canGoi} readAt={hang.data?.read_at ?? data?.read_at} bao={setBao} mo={moGoi} vung="vh-viec-goi"
          anHien={<NutAnHien mo={moGoi} doi={() => setMoGoi(!moGoi)} ten="các đơn cần gọi lại" vung="vh-viec-goi" />} />}
        {don.length > 0 && <li className="nhom" aria-label="Đơn chờ duyệt">
          <span className="vh-g warn" aria-hidden="true">◆</span>
          <span className="than"><b>{don.length} đơn chờ duyệt</b><small>Sớm nhất nhận lúc {gioPhut(don[0].created_at)} · bếp chưa làm khi chưa duyệt{nDonThu > 0 && ` · đang cộng thử ${nDonThu}`}</small></span>
          <NutAnHien mo={moDuyet} doi={() => setMoDuyet(!moDuyet)} ten="các đơn chờ duyệt" vung="vh-viec-duyet" />
          <ul className="vh-viec-con" id="vh-viec-duyet" hidden={!moDuyet}>
            {don.map((d) => <li key={d.sales_order_id} aria-label={`Đơn ${d.sales_order_id}`}>
              <span className="than"><b><BieuTuongKenh kenh={d.channel_code} />Đơn {d.sales_order_id} · {tenKenh(d, tenBan)} · {tien(d.total_vnd)}</b>
                <small>Nhận <time dateTime={d.created_at}>{gioPhut(d.created_at)}</time>{d.customer_needed_at && ` · hẹn ${chuLuc(d.customer_needed_at, hang.data?.read_at)}`}{d.lines.length > 0 && ` · ${monGon(d)}`}</small></span>
              {(duocGhi || coThu(d)) && <div className={`vh-hd ${duocGhi ? "duyet" : "mot"}`}>
                {duocGhi && <Button className="vh-primary" disabled={tra.dangGhi} aria-label={`Duyệt đơn ${d.sales_order_id}`} onClick={() => tra.duyet(d.sales_order_id, tenDon(d))}>Duyệt</Button>}
                {nutThu(d)}
                {duocGhi && <Button variant="outline" disabled={tra.dangGhi} aria-label={`Từ chối đơn ${d.sales_order_id}`} onClick={() => tuChoi(d, false)}>Từ chối</Button>}
              </div>}
            </li>)}
            <li className="cuoi"><Button ref={nutChiTiet} variant="outline" className="vh-sm" onClick={() => setMoNgan(true)}>Xem chi tiết từng đơn</Button></li>
          </ul>
        </li>}
        {hang.data && dangLam.length > 0 && <NhomDonDangLam don={dangLam} boQuen={boQuen} readAt={hang.data.read_at} duocGhi={duocGhi} laChu={laChu} bao={setBao} mo={moLam} vung="vh-viec-lam"
          anHien={<NutAnHien mo={moLam} doi={() => setMoLam(!moLam)} ten="các đơn đang làm" vung="vh-viec-lam" />} />}
      </ul>}
    </div>
    <NganDay open={moNgan && don.length > 0} onOpenChange={(open) => { if (!open) setMoNgan(false); }} className="trang-van-hanh"
      tieuDe={`Đơn chờ duyệt · ${don.length}`} nhanChan="Đơn chờ duyệt"
      onCloseAutoFocus={(e) => { if (!tra.dangHoi && nutChiTiet.current?.isConnected) { e.preventDefault(); nutChiTiet.current.focus(); } }}
      chan={<Button variant="outline" className="col-span-2" onClick={() => { setMoNgan(false); document.getElementById("vh-bep")?.scrollIntoView(); }}>Xem Bếp cần làm</Button>}>
      {don.some(coThu) && <p className="vh-ngan-thu" role="status"><CauCongThu serving={serving} thu={thu} /></p>}
      <div className="space-y-2">{don.map((d) => the(d, true))}</div>
    </NganDay>
    {tra.ngan}
  </section>;
}
