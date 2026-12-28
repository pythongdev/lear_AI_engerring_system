"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, QrCode, RotateCw, ShoppingBag, Truck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { usePhien } from "@/lib/auth/session";
import { useApi } from "@/lib/api/provider";
import { loiRaBan } from "@/app/quay/san-xuat/du-lieu-ra-ban";
import { call, type ApiFailure } from "@/lib/api/client";
import { BaoMatKetNoi, TinHieuProvider, useTrangThaiTinHieu } from "@/lib/realtime/tin-hieu";
import type { Muc } from "./buoc-ban";
import { banhNhanLa, cotVanHanh, demBanh, tenThu, type ThuVanHanh } from "./cot-van-hanh";
import { NutAnHien, cauSo, chuLuaChon, cong, cotTongThieu, demGon, gio, gioPhut, gonTheo, thuCot, type CotHienThi } from "./dem-ban";
import { useBangVanHanh, useCanGoiLai, useHangChoChuQuan, useBanQuan, useBangSanXuat, khoaSanXuatVanHanh, loiVanHanh, type BangSanXuat, type BangVanHanh, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { nhanBan, soBan, tenBanHien } from "./nhan-ban";
import { phienCanThu, useThuTien } from "./thu-tien-ban";
import { TungBan } from "./tung-ban";
import { choBaoLau } from "./gio-cho";
import { NhomCanGoiLai } from "./can-goi-lai";
import { NhomDonDangLam } from "./don-gap";
import { KhoiNhanXet } from "./nhan-xet-phien";
import "./van-hanh.css";

type Phien = BangVanHanh["sessions"][number];
const nhanNgan = (label: string) => /^\d+$/.test(label.trim()) ? `B${soBan(label)}` : label.trim();
const nhanBanNgan = (p: Phien) => p.tables.map((b) => nhanNgan(b.label)).join(" + ");
// sale_date là ngày bán backend trả (YYYY-MM-DD); chỉ đảo thứ tự chữ, không qua Date để khỏi lệch múi giờ.
const ngayBan = (d: string) => d.split("-").reverse().join("/");
const khung = "vh-card space-y-2";
const demCot = (items: ThuVanHanh[], f: "ordered" | "served" | "missing") => cotTongThieu.reduce((n, c) => n + cong(thuCot(items, c), f), 0);

// VH3-04 (ADR-176; chủ repo 2026-12-22, VH3-01 câu 1–3): đem ra **một lệnh cho cả bàn**. Phần bếp làm xong chưa đem ra của
// một thứ ở một bàn = nhỏ nhất của `made` phần bàn ấy qua mọi hàng trạm khớp khoá gom (một thứ có thể qua hai trạm); số chọn dừng ở
// đó (không cho vượt, câu 2). Thân `POST /served-marks` gửi mỗi hàng trạm với cùng số cái, như ngăn Đem ra cũ (VH-07).
type HangSX = BangSanXuat["rows"][number];
type DemRaThu = { item: ThuVanHanh; hang: HangSX[]; daLam: number };
const khopKhoa = (h: HangSX, i: ThuVanHanh) => h.menu_component_id === i.menu_component_id &&
  h.filling_option_ids.length === i.filling_option_ids.length && h.filling_option_ids.every((id, k) => id === i.filling_option_ids[k]);
function demRaCua(p: Phien, bangSX?: BangSanXuat): DemRaThu[] {
  const maBan = p.tables[0].dining_table_id;
  return p.items.filter((i) => i.missing > 0).map((item) => {
    const hang = bangSX?.rows.filter((h) => khopKhoa(h, item) && h.parts.some((x) => x.dining_table_id === maBan)) ?? [];
    const daLam = hang.length ? Math.min(item.missing, ...hang.map((h) => h.parts.filter((x) => x.dining_table_id === maBan).reduce((n, x) => n + x.made, 0))) : 0;
    return { item, hang, daLam };
  });
}
const gonDem = (ds: { item: ThuVanHanh; so: number }[]) => demGon(ds.filter((d) => d.so > 0).map((d) => ({ ...d.item, ordered: d.so })));
// Gửi một lệnh đem ra cho cả bàn; chặn bấm lặp bằng `chot`, mất phản hồi không gửi lại ngầm; xong chỉ invalidate rồi đọc lại (ADR-102).
function useGuiDemRa() {
  const api = useApi();
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  async function gui(p: Phien, ds: { item: ThuVanHanh; hang: HangSX[]; so: number }[]): Promise<{ ok: true; cau: string } | { ok: false; loi: string }> {
    if (chot.current) return { ok: false, loi: "" };
    chot.current = true; setDangGhi(true);
    try {
      const co = ds.filter((d) => d.so > 0);
      const r = await call(api.POST("/served-marks", { body: { dining_table_id: p.tables[0].dining_table_id,
        items: co.flatMap((d) => d.hang.map((h) => ({ station_code: h.station_code, menu_component_id: h.menu_component_id, filling_option_ids: h.filling_option_ids, quantity: d.so }))) } }));
      const docLai = () => Promise.allSettled([["service-board"], khoaSanXuatVanHanh].map((queryKey) => qc.invalidateQueries({ queryKey })));
      if (r.ok) { void docLai(); return { ok: true, cau: `Đã ghi đem ra ${co.reduce((n, d) => n + d.so, 0)} cái cho ${nhanBan(p)}: ${gonDem(co)}.` }; }
      if (r.failure.kind === "rejected" && (r.failure.code === "served_quantity_exceeds_made" || r.failure.code.endsWith("_not_found"))) void docLai();
      return { ok: false, loi: loiRaBan(r.failure) };
    } finally { chot.current = false; setDangGhi(false); }
  }
  return { gui, dangGhi };
}
function NganChonSo({ phien, dong, bao }: { phien: Phien; dong: () => void; bao: (s: string) => void }) {
  const sx = useBangSanXuat();
  const { gui, dangGhi } = useGuiDemRa();
  const [chon, setChon] = useState<Record<string, number>>({});
  const [loi, setLoi] = useState<string | null>(null);
  const ds = demRaCua(phien, sx.data);
  const khoa = (i: ThuVanHanh) => `${i.menu_component_id}-${i.filling_option_ids.join(",")}-${i.component_name}`;
  const da = ds.map((d) => ({ ...d, so: chon[khoa(d.item)] ?? 0 }));
  const tong = da.reduce((n, d) => n + d.so, 0);
  async function xacNhan() {
    if (!tong) return;
    setLoi(null);
    const r = await gui(phien, da);
    if (r.ok) { dong(); bao(r.cau); } else if (r.loi) setLoi(r.loi);
  }
  return <NganDay open onOpenChange={(open) => { if (!open && !dangGhi) dong(); }} className="trang-van-hanh"
    tieuDe={`${nhanBan(phien)} · chọn số đem ra`} nhanChan="Ghi đem ra"
    chan={<><Button variant="outline" disabled={dangGhi} onClick={dong}>Huỷ</Button>
      <Button className="vh-primary" disabled={dangGhi || !tong} aria-busy={dangGhi} onClick={() => void xacNhan()}>{tong ? `Đem ra ${tong} cái` : "Chọn số để đem ra"}</Button></>}>
    {sx.isError ? <p role="alert">Chưa đọc được số bếp đã làm. {loiVanHanh(sx.error as unknown as ApiFailure)}</p> : !sx.data ? <p role="status">Đang đọc số bếp đã làm…</p> : <>
      <p className="vh-muted">Chọn số cái mỗi thứ vừa đem ra; một lần xác nhận là một lệnh cho cả bàn.</p>
      {!ds.length && <p>Bàn này đã ra đủ món.</p>}
      {da.map((d) => { const ten = tenThu(d.item), max = Math.min(7, d.daLam);
        return <div key={khoa(d.item)} className="vh-chon-so">
          <p><b>{ten}</b> <span className="vh-muted">· còn thiếu {d.item.missing} · bếp xong {d.daLam}</span></p>
          <div className="vh-so-chon" role="group" aria-label={`${ten}: số đem ra`}>{Array.from({ length: max + 1 }, (_, n) =>
            <Button key={n} variant="outline" aria-pressed={d.so === n} disabled={dangGhi} onClick={() => setChon({ ...chon, [khoa(d.item)]: n })}>{n}</Button>)}</div>
          {d.daLam < d.item.missing && <p className="vh-muted">Còn {d.item.missing - d.daLam} cái bếp chưa làm xong.</p>}
        </div>; })}
      <p role="status">{tong ? `Đem ra ${tong} cái: ${gonDem(da)}.` : "Chưa chọn số nào."}</p>
    </>}
    {loi && <p role="alert">{loi}</p>}
  </NganDay>;
}
const tenKenh = (don: HangChoChuQuan["orders"][number], tenBan: (id: number | null) => string | undefined) =>
  don.channel_code === "qr_table" ? tenBanHien(tenBan(don.dining_table_id) ?? (don.dining_table_id == null ? "" : `#${don.dining_table_id}`)) : don.channel_code === "delivery" ? "Giao tận nơi" : "Khách đến lấy";
function BieuTuongKenh({ kenh }: { kenh: string }) {
  const Icon = kenh === "qr_table" ? QrCode : kenh === "delivery" ? Truck : ShoppingBag;
  return <Icon aria-hidden="true" className="vh-kenh" />;
}
// VH3-10 (ADR-174): thứ đang cộng thử — bàn sắp phục vụ hoặc đơn chờ có bàn — cùng một hình để thanh còn thiếu, dòng kết quả và
// bảng so sánh cộng như nhau. `items` của đơn do backend đếm (GET /counter/queue), FE chỉ cộng. `ban` nhận ra bàn đã đếm: đơn gọi
// thêm của bàn đang ra món, hay đơn và bàn cùng cộng thử, chỉ tính một bàn ở câu *N bàn cùng ra món*.
type ThuThem = { k: string; ten: string; gon: string; hang: string; phu: string; ban: string; items: ThuVanHanh[] };
const thuBan = (p: Phien): ThuThem => ({ k: `p${p.table_session_id}`, ten: nhanBan(p), gon: nhanBanNgan(p), hang: nhanBanNgan(p), ban: `p${p.table_session_id}`,
  phu: p.first_ordered_at ? `gọi ${gioPhut(p.first_ordered_at)}` : "", items: p.items });
function thuDon(d: HangChoChuQuan["orders"][number], data: BangVanHanh): ThuThem {
  const phien = data.sessions.find((p) => p.tables.some((b) => b.dining_table_id === d.dining_table_id));
  const label = [...(phien?.tables ?? []), ...data.empty_tables].find((b) => b.dining_table_id === d.dining_table_id)?.label ?? `#${d.dining_table_id}`;
  const ten = `đơn ${d.sales_order_id} (${tenBanHien(label)})`;
  return { k: `d${d.sales_order_id}`, ten, gon: ten, hang: `đơn ${d.sales_order_id}`, phu: `${nhanNgan(label)} · nhận ${gioPhut(d.created_at)}`, items: d.items,
    ban: phien ? `p${phien.table_session_id}` : `b${d.dining_table_id}` };
}
const theoGioNhan = (a: { created_at: string }, b: { created_at: string }) => Date.parse(a.created_at) - Date.parse(b.created_at);
// VH3-06 (ADR-176, bản thử v3 BepCanLam): khối bếp chỉ còn thứ không có chỗ khác — nút *Thử thêm bàn sắp phục vụ* (chỗ duy nhất
// cộng thử một bàn, thay ô tick của *Cộng thử ghép đơn*), bảng so sánh khi đang cộng thử (mỗi bàn một hàng *Thêm*, VH-13; hàng
// *Sau khi cộng* ở thanh còn thiếu nên không lặp, thay thứ tự T-472) và ghi chú trứng theo loại, nhiều nhân. Chỉ cộng đếm `missing`
// theo năm cột, không tiền, không ghi gì. Khoảng chờ = read_at − first_ordered_at, FE trừ chỉ để hiện (VH3-01 câu 4; chữ ở gio-cho.ts).
const theoGioGoi = (a: Phien, b: Phien) => (a.first_ordered_at ? Date.parse(a.first_ordered_at) : Infinity) - (b.first_ordered_at ? Date.parse(b.first_ordered_at) : Infinity);
function BepCanLam({ data, serving, waiting, thu, chon, doi }: { data: BangVanHanh; serving: Phien[]; waiting: Phien[]; thu: ThuThem[]; chon: number[]; doi: (ids: number[]) => void }) {
  const tatCa = serving.flatMap((p) => p.items);
  const dangRa = serving.filter((p) => cong(p.items, "missing") > 0);
  const truoc = (c: CotHienThi) => cong(thuCot(tatCa, c), "missing");
  const tong = (f: (c: CotHienThi) => number) => cotTongThieu.reduce((n, c) => n + f(c), 0);
  const them = (ts: ThuThem[]) => (c: CotHienThi) => cong(thuCot(ts.flatMap((t) => t.items), c), "missing");
  const soBanRa = new Set([...dangRa.map((p) => `p${p.table_session_id}`), ...thu.map((t) => t.ban)]).size;
  const trung = new Map<string, number>();
  for (const i of thuCot(tatCa, "Trứng")) if (i.missing > 0) { const loai = cotVanHanh(i).dong.toLowerCase(); trung.set(loai, (trung.get(loai) ?? 0) + i.missing); }
  const nhieu = serving.map((p) => {
    const x = cotTongThieu.map((c) => { const n = cong(thuCot(p.items, c).filter((i) => i.extra_filling), "missing"); return n ? `${n} ${c.toLowerCase()}` : ""; }).filter(Boolean);
    return x.length ? `${nhanBan(p)}: ${x.join(", ")}` : "";
  }).filter(Boolean);
  const hang = (nhan: ReactNode, f: (c: CotHienThi) => number, lop = "", dau = "") => <div className={`ss-row ${lop}`} role="row">
    <span className="ss-l" role="rowheader">{nhan}</span>
    {cotTongThieu.map((c) => <b key={c} role="cell" data-cot={c} className={f(c) ? undefined : "zero"}>{f(c) ? `${dau}${f(c)}` : dau ? "–" : 0}</b>)}
  </div>;
  const nhanLa = gonTheo(banhNhanLa(tatCa), "missing");
  const coGi = nhanLa || thu.length || waiting.length || trung.size || nhieu.length;
  return <section id="vh-bep" aria-label="Bếp cần làm" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Bếp cần làm</h2></div>
    {thu.length > 0 && <div className="vh-so-sanh">
      <div role="table" aria-label="So sánh khi cộng thử">
        <div className="ss-row ss-h" role="row"><span className="ss-l" role="columnheader"><span className="sr-only">Hàng</span></span>{cotTongThieu.map((c) => <span key={c} role="columnheader">{c}</span>)}</div>
        {hang(<><b>Trước khi cộng</b><small>{dangRa.length} bàn</small></>, truoc)}
        {thu.map((t) => <Fragment key={t.k}>{hang(<><b>Thêm {t.hang}</b>{t.phu && <small>{t.phu}</small>}</>, them([t]), "ss-add", "+")}</Fragment>)}
      </div>
      <p className="ss-note">Nếu nhận {thu.map((t) => t.ten).join(", ")}: <b>{soBanRa}</b> bàn cùng ra món, tổng thiếu từ <b>{tong(truoc)}</b> lên <b>{tong(truoc) + tong(them(thu))}</b> (+{tong(them(thu))}).</p>
    </div>}
    {waiting.length > 0 && <div className="vh-bep-thu">
      <p>Thử thêm bàn sắp phục vụ</p>
      <div role="group" aria-label="Thử thêm bàn vào Tổng còn thiếu">{[...waiting].sort(theoGioGoi).map((p) => {
        const id = p.table_session_id, bat = chon.includes(id);
        return <Button key={id} variant="outline" aria-pressed={bat} onClick={() => doi(bat ? chon.filter((x) => x !== id) : [...chon, id])}>
          {nhanBan(p)} · {cauSo(p.items, "ordered")}{p.first_ordered_at && ` · chờ ${choBaoLau(p.first_ordered_at, data.read_at)}`}</Button>;
      })}</div>
      <p className="vh-note">Cộng thử chỉ trên màn hình, không ghi gì vào đơn.</p>
    </div>}
    {trung.size > 0 && <p className="vh-bep-ghi"><b>Trứng còn thiếu:</b> {[...trung].map(([loai, n]) => `${loai} ${n}`).join(" · ")}</p>}
    {nhanLa && <p className="vh-bep-ghi"><b>Khác còn thiếu:</b> {nhanLa}</p>}
    {nhieu.length > 0 && <p className="vh-bep-ghi"><b>Nhiều nhân còn thiếu:</b> {nhieu.join(" · ")}</p>}
    {!coGi && <p className="vh-muted">{tong(truoc) ? "Chưa có bàn sắp phục vụ để thử thêm." : "Bếp không thiếu gì."}</p>}
  </section>;
}
// VH3-03 (ADR-176, bản thử v3 ViecTiepTheo): khối đầu trang trả lời *bây giờ cần làm gì*, mỗi bước vòng đời một nhóm có nút
// Ẩn/Hiện riêng (mặc định mở, không nhớ qua lần mở trang): Cần gọi lại (T-463, can-goi-lai.tsx) → Duyệt (VH3-03) → Đơn đang làm (T-449, don-gap.tsx) → Bàn đang phục vụ (VH3-04) → Thu tiền → Dọn bàn
// (VH3-05, thay khối *Thu tiền và dọn bàn* của T-512). Đơn có bàn có nút *Cộng thử* (VH3-10, ADR-174; đơn giao, đến lấy không
// có — VH3-01 câu 5); bảng phục vụ chưa đọc được thì ẩn nút vì chưa có số để cộng vào.
type DonCho = HangChoChuQuan["orders"][number];
// Lời từ chối của hai cửa duyệt · từ chối đơn; mất phản hồi không gửi lại ngầm (01-khung-fe §6 *Gửi*), mã lạ rơi về loiVanHanh.
function loiDuyetDon(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy xem lại hàng chờ trước khi bấm lại.";
  if (f.kind === "rejected" && f.code === "not_on_counter_duty") return "Bạn chưa đứng quầy. Hãy nhận ca quầy trước khi duyệt đơn.";
  return loiVanHanh(f);
}
const monGon = (don: DonCho) => don.lines.map((d) => [d.quantity, d.item_name.toLowerCase(), chuLuaChon(d.options)].filter(Boolean).join(" ")).join(" · ");
function NutCongThu({ id, bat, doi }: { id: number; bat: boolean; doi: () => void }) {
  return <Button variant="outline" className="vh-nut-thu" aria-pressed={bat} aria-label={`Cộng thử đơn ${id}`} onClick={doi}>{bat && <Check aria-hidden="true" />}Cộng thử</Button>;
}
function TheDon({ don, tenBan, duocGhi, dangGhi, duyet, tuChoi, nutThu }: {
  don: DonCho; tenBan: (id: number | null) => string | undefined; duocGhi: boolean; dangGhi: boolean; duyet: () => void; tuChoi: () => void; nutThu?: ReactNode;
}) {
  return <article aria-label={`Đơn ${don.sales_order_id}`} className="vh-don">
    <div className="vh-don-head"><BieuTuongKenh kenh={don.channel_code} /><h3>Đơn {don.sales_order_id} · {tenKenh(don, tenBan)}</h3><span className="vh-badge warn">◆ Chờ duyệt</span></div>
    <p className="vh-need-sub">Nhận lúc <time dateTime={don.created_at}>{gioPhut(don.created_at)}</time>{don.customer_phone && <> · Số liên hệ <span className="so">{don.customer_phone}</span></>}</p>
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
function CauCongThu({ serving, thu }: { serving: Phien[]; thu: ThuThem[] }) {
  const truoc = demCot(serving.flatMap((p) => p.items), "missing"), them = demCot(thu.flatMap((t) => t.items), "missing");
  return thu.length ? <>Cộng thử {thu.map((t) => t.gon).join(", ")}: bếp thiếu từ <b>{truoc}</b> lên <b>{truoc + them}</b> (+{them}).</>
    : <>Bếp đang thiếu <b>{truoc}</b> cái. Chạm Cộng thử ở một đơn có bàn để xem tổng thiếu nếu nhận đơn ấy.</>;
}
function KetQuaCongThu({ serving, thu, boChon }: { serving: Phien[]; thu: ThuThem[]; boChon: () => void }) {
  if (!thu.length) return <div className="vh-viec-thu" role="status" />;
  return <div className="vh-viec-thu" role="status">
    <p><CauCongThu serving={serving} thu={thu} /></p>
    <div className="vh-act2"><a className="vh-hop" href="#vh-bep">Xem Bếp cần làm</a><Button variant="outline" className="vh-sm" onClick={boChon}>Bỏ cộng thử</Button></div>
  </div>;
}
function ViecTiepTheo({ data, thu, boChon, chonDon, doiDon, duocGhi, laChu, moChonSo, bao: baoDemRa }: {
  data?: BangVanHanh; thu: ThuThem[]; boChon: () => void; chonDon: number[]; doiDon: (ids: number[]) => void; duocGhi: boolean; laChu: boolean; moChonSo?: (p: Phien) => void; bao: (s: string) => void;
}) {
  const hang = useHangChoChuQuan();
  const api = useApi();
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  const [bao, setBao] = useState("");
  const [tuChoi, setTuChoi] = useState<{ id: number; tuNgan: boolean } | null>(null);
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
  const serving = data?.sessions.filter((p) => p.service_group === "serving") ?? [];
  const don = [...(hang.data?.orders ?? [])].sort(theoGioNhan);
  const dangLam = hang.data?.active_orders ?? [];
  const coThu = (d: DonCho) => !!data && d.dining_table_id != null;
  const nutThu = (d: DonCho) => {
    const id = d.sales_order_id, bat = chonDon.includes(id);
    return coThu(d) ? <NutCongThu id={id} bat={bat} doi={() => doiDon(bat ? chonDon.filter((x) => x !== id) : [...chonDon, id])} /> : null;
  };
  const nDonThu = don.filter((d) => coThu(d) && chonDon.includes(d.sales_order_id)).length;
  async function gui(loai: "duyet" | "tu-choi", id: number) {
    if (chot.current) return;
    chot.current = true; setDangGhi(true); setBao("");
    try {
      const r = loai === "duyet" ? await call(api.POST("/orders/{sales_order_id}/approval", { params: { path: { sales_order_id: id } } }))
        : await call(api.POST("/orders/{sales_order_id}/rejection", { params: { path: { sales_order_id: id } } }));
      if (r.ok) setBao(`Đã ${loai === "duyet" ? "duyệt" : "từ chối"} đơn ${id}.`);
      else setBao(loiDuyetDon(r.failure));
      if (loai === "tu-choi") dongTuChoi();
      await qc.invalidateQueries();
    } finally { chot.current = false; setDangGhi(false); }
  }
  function moTuChoi(id: number, tuNgan: boolean) { if (tuNgan) setMoNgan(false); setTuChoi({ id, tuNgan }); }
  // Từ chối mở từ ngăn Đơn chờ duyệt thì xong (giữ hay từ chối) quay về ngăn.
  function dongTuChoi() { setTuChoi((t) => { if (t?.tuNgan) setMoNgan(true); return null; }); }
  // VH3-04: nhóm Bàn đang phục vụ — bàn còn thiếu, chưa chờ thanh toán, theo giờ gọi (máy không chọn bàn hộ, shop-facts §5.4).
  const sx = useBangSanXuat();
  const [moBan, setMoBan] = useState(true);
  const demRa = useGuiDemRa();
  const [loiDem, setLoiDem] = useState("");
  const gioGoi = (p: Phien) => p.first_ordered_at ? Date.parse(p.first_ordered_at) : Infinity;
  const dangRa = serving.filter((p) => p.session_status !== "awaiting_payment" && cong(p.items, "missing") > 0).sort((a, b) => gioGoi(a) - gioGoi(b));
  const monRaBan = dangRa.flatMap((p) => p.items);
  const lamXong = (p: Phien) => p.tables.length === 1 ? demRaCua(p, sx.data).filter((d) => d.daLam > 0) : [];
  const tongLamXong = sx.data ? dangRa.reduce((n, p) => n + lamXong(p).reduce((m, d) => m + d.daLam, 0), 0) : 0;
  async function demHet(p: Phien) {
    setLoiDem("");
    const r = await demRa.gui(p, lamXong(p).map((d) => ({ ...d, so: d.daLam })));
    if (r.ok) baoDemRa(r.cau); else if (r.loi) setLoiDem(r.loi);
  }
  // VH3-05: nhóm Thu tiền (bàn chờ thanh toán, rồi bàn đủ món chưa tính tiền) và Dọn bàn (`needs_cleaning` của GET /dining-tables).
  const tt = useThuTien(laChu);
  const canThu = phienCanThu(data);
  const nChoThu = canThu.filter((p) => p.session_status === "awaiting_payment").length;
  const choDon = ban.data?.tables.filter((b) => b.state === "needs_cleaning") ?? [];
  const [moThu, setMoThu] = useState(true), [moDon, setMoDon] = useState(true);
  const soNhom = [canGoi, don, dangLam, dangRa, canThu, choDon].filter((x) => x.length).length;
  const the = (d: DonCho, tuNgan: boolean) => <TheDon key={d.sales_order_id} don={d} tenBan={tenBan} duocGhi={duocGhi} dangGhi={dangGhi}
    duyet={() => void gui("duyet", d.sales_order_id)} tuChoi={() => moTuChoi(d.sales_order_id, tuNgan)} nutThu={nutThu(d)} />;
  return <section id="vh-viec" aria-label="Việc tiếp theo" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Việc tiếp theo{soNhom > 0 && <span className="vh-muted"> · {soNhom}</span>}</h2>
      <NutAnHien mo={moKhoi} doi={() => setMoKhoi(!moKhoi)} ten="việc tiếp theo" vung="vh-viec-than" /></div>
    {bao && <p role="status">{bao}</p>}
    <div id="vh-viec-than" hidden={!moKhoi}>
      <KetQuaCongThu serving={serving} thu={thu} boChon={boChon} />
      {hang.isPending && <p role="status">Đang đọc đơn chờ…</p>}
      {hang.isError && <p role="alert">Chưa đọc được đơn chờ. {loiVanHanh(hang.error as unknown as ApiFailure)} <Button variant="outline" onClick={() => void hang.refetch()}>Đọc lại đơn chờ</Button></p>}
      {duocGhi && goiLai.isPending && <p role="status">Đang đọc đơn cần gọi lại…</p>}
      {duocGhi && goiLai.isError && <p role="alert">Chưa đọc được đơn cần gọi lại. {loiVanHanh(goiLai.error as unknown as ApiFailure)} <Button variant="outline" onClick={() => void goiLai.refetch()}>Đọc lại đơn cần gọi</Button></p>}
      {duocGhi && goiLai.data?.length === 0 && <p className="vh-muted">Không có đơn cần gọi lại.</p>}
      {ban.isError && <p role="alert">Chưa đọc được bàn chờ dọn. {loiVanHanh(ban.error as unknown as ApiFailure)}</p>}
      {/* VH3-05: mọi bàn còn thiếu đã ở nhóm Bàn đang phục vụ hay Thu tiền, nên câu rỗng thôi kèm *Bếp còn thiếu N cái* của v3. */}
      {hang.data && !ban.isPending && !soNhom && <p className="vh-muted">Không có việc chờ.</p>}
      {loiDem && <p role="alert">{loiDem}</p>}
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
                <small>Nhận <time dateTime={d.created_at}>{gioPhut(d.created_at)}</time>{d.lines.length > 0 && ` · ${monGon(d)}`}</small></span>
              {(duocGhi || coThu(d)) && <div className={`vh-hd ${duocGhi ? "duyet" : "mot"}`}>
                {duocGhi && <Button className="vh-primary" disabled={dangGhi} aria-label={`Duyệt đơn ${d.sales_order_id}`} onClick={() => void gui("duyet", d.sales_order_id)}>Duyệt</Button>}
                {nutThu(d)}
                {duocGhi && <Button variant="outline" disabled={dangGhi} aria-label={`Từ chối đơn ${d.sales_order_id}`} onClick={() => moTuChoi(d.sales_order_id, false)}>Từ chối</Button>}
              </div>}
            </li>)}
            <li className="cuoi"><Button ref={nutChiTiet} variant="outline" className="vh-sm" onClick={() => setMoNgan(true)}>Xem chi tiết từng đơn</Button></li>
          </ul>
        </li>}
        {hang.data && dangLam.length > 0 && <NhomDonDangLam don={dangLam} readAt={hang.data.read_at} duocGhi={duocGhi} bao={setBao} mo={moLam} vung="vh-viec-lam"
          anHien={<NutAnHien mo={moLam} doi={() => setMoLam(!moLam)} ten="các đơn đang làm" vung="vh-viec-lam" />} />}
        {dangRa.length > 0 && <li className="nhom" aria-label="Bàn đang phục vụ">
          <span className="vh-g warn" aria-hidden="true">●</span>
          <span className="than"><b>{dangRa.length} bàn đang phục vụ</b><small>Còn thiếu {cauSo(monRaBan, "missing", true)} · đã đem ra {demBanh(monRaBan, "served")} / khách đặt {demBanh(monRaBan, "ordered")} cái{tongLamXong > 0 && ` · bếp làm xong ${tongLamXong} chưa đem ra`}</small></span>
          <NutAnHien mo={moBan} doi={() => setMoBan(!moBan)} ten="các bàn đang phục vụ" vung="vh-viec-ban" />
          <ul className="vh-viec-con" id="vh-viec-ban" hidden={!moBan}>
            {dangRa.map((p) => {
              const xong = lamXong(p), m = xong.reduce((n, d) => n + d.daLam, 0), ban = nhanBan(p), ghep = p.tables.length > 1;
              const xemBan = <Button variant="outline" onClick={() => document.getElementById(`vh-ban-${p.table_session_id}`)?.scrollIntoView()}>Xem bàn<span className="sr-only"> {ban}</span></Button>;
              return <li key={p.table_session_id} aria-label={ban}>
                <span className="than"><b>{ban} · còn thiếu {cauSo(p.items, "missing", true)}</b>
                  <small>Đã đem ra {demBanh(p.items, "served")} / khách đặt {demBanh(p.items, "ordered")} cái{p.first_ordered_at && <> · gọi <time dateTime={p.first_ordered_at}>{gioPhut(p.first_ordered_at)}</time></>}</small>
                  {m > 0 && <small>Bếp làm xong {m}, chưa đem ra: {gonDem(xong.map((d) => ({ item: d.item, so: d.daLam })))}</small>}
                  {ghep && moChonSo && <small>Bàn ghép: ghi đem ra ở màn Sản xuất của quầy.</small>}</span>
                {!moChonSo || ghep ? <div className="vh-hd mot">{xemBan}</div>
                  : m > 0 ? <div className="vh-hd">
                    <Button className="vh-primary" disabled={demRa.dangGhi} aria-label={`Đem ra ${m} cái cho ${ban}: ${gonDem(xong.map((d) => ({ item: d.item, so: d.daLam })))}`} onClick={() => void demHet(p)}>Đem ra {m}</Button>
                    <Button variant="outline" aria-label={`Chọn số đem ra cho ${ban}`} onClick={() => moChonSo(p)}>Chọn số</Button></div>
                  : <div className="vh-hd">
                    <Button variant="outline" aria-label={`Chọn số đem ra cho ${ban}`} onClick={() => moChonSo(p)}>Chọn số</Button>{xemBan}</div>}
              </li>;
            })}
          </ul>
        </li>}
        {canThu.length > 0 && <li className="nhom" aria-label="Thu tiền">
          <span className="vh-g warn" aria-hidden="true">₫</span>
          <span className="than"><b>{canThu.length} bàn cần thanh toán</b><small>{[nChoThu && `${nChoThu} chờ thu tiền`, canThu.length - nChoThu && `${canThu.length - nChoThu} đủ món, chưa tính tiền`].filter(Boolean).join(" · ")}</small></span>
          <NutAnHien mo={moThu} doi={() => setMoThu(!moThu)} ten="các bàn cần thanh toán" vung="vh-viec-thu" />
          <ul className="vh-viec-con" id="vh-viec-thu" hidden={!moThu}>
            {canThu.map((p) => {
              const ten = nhanBan(p), cho = p.session_status === "awaiting_payment", thieuP = cong(p.items, "missing"), ra = cauSo(p.items, "served");
              return <li key={p.table_session_id} aria-label={ten}>
                <span className="than"><b>{ten} · {cho ? "phải thu" : "thu lúc này"} {tien(p.served_amount_vnd)}</b>
                  <small>{cho ? `Chờ thanh toán · ${thieuP ? `còn thiếu ${cauSo(p.items, "missing")}, thu tiền sẽ huỷ phần ấy` : `đã ra đủ ${ra}`}` : `Đủ món ${ra} · chưa tính tiền`}{p.tables.length > 1 && " · một hoá đơn cho cả bàn ghép"}</small></span>
                {duocGhi && <div className="vh-hd mot">{cho
                  ? <Button className="vh-primary" disabled={tt.dangGhi} aria-label={`Thu tiền ${ten}`} onClick={() => tt.moThu(p)}>Thu tiền</Button>
                  : <Button variant="outline" disabled={tt.dangGhi} aria-label={`Tính tiền ${ten}`} onClick={() => void tt.tinhTien(p)}>Tính tiền</Button>}</div>}
              </li>;
            })}
          </ul>
        </li>}
        {choDon.length > 0 && <li className="nhom" aria-label="Dọn bàn">
          <span className="vh-g cleaning" aria-hidden="true">△</span>
          <span className="than"><b>{choDon.length} bàn chờ dọn</b><small>Đã thu tiền · dọn xong bàn mới nhận khách</small></span>
          <NutAnHien mo={moDon} doi={() => setMoDon(!moDon)} ten="các bàn chờ dọn" vung="vh-viec-don" />
          <ul className="vh-viec-con" id="vh-viec-don" hidden={!moDon}>
            {choDon.map((b) => <li key={b.dining_table_id} aria-label={tenBanHien(b.label)}>
              <span className="than"><b>{tenBanHien(b.label)} · đã thu tiền</b><small>Dọn xong bàn mới nhận khách</small></span>
              {duocGhi && <div className="vh-hd mot"><Button variant="outline" disabled={tt.dangGhi} aria-label={`Đã dọn ${tenBanHien(b.label)}`} onClick={() => void tt.daDon(b)}>Đã dọn</Button></div>}
            </li>)}
          </ul>
        </li>}
      </ul>}
      {tt.bao && <p role="status" aria-label="Kết quả thu tiền">{tt.bao}</p>}
      {tt.ngan}
    </div>
    <NganDay open={moNgan && don.length > 0} onOpenChange={(open) => { if (!open) setMoNgan(false); }} className="trang-van-hanh"
      tieuDe={`Đơn chờ duyệt · ${don.length}`} nhanChan="Đơn chờ duyệt"
      onCloseAutoFocus={(e) => { if (tuChoi === null && nutChiTiet.current?.isConnected) { e.preventDefault(); nutChiTiet.current.focus(); } }}
      chan={<Button variant="outline" className="col-span-2" onClick={() => { setMoNgan(false); document.getElementById("vh-bep")?.scrollIntoView(); }}>Xem Bếp cần làm</Button>}>
      {don.some(coThu) && <p className="vh-ngan-thu" role="status"><CauCongThu serving={serving} thu={thu} /></p>}
      <div className="space-y-2">{don.map((d) => the(d, true))}</div>
    </NganDay>
    <NganDay open={tuChoi !== null} onOpenChange={(open) => { if (!open && !dangGhi) dongTuChoi(); }} className="trang-van-hanh"
      tieuDe={`Từ chối đơn ${tuChoi?.id ?? ""}`} moTa="Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?" nhanChan="Từ chối đơn"
      chan={<><Button variant="outline" disabled={dangGhi} onClick={dongTuChoi}>Giữ đơn</Button>
        <Button className="vh-danger" disabled={dangGhi} aria-busy={dangGhi} onClick={() => void gui("tu-choi", tuChoi!.id)}>Xác nhận từ chối</Button></>} />
  </section>;
}
// VH-15: chip một dòng cho mỗi thứ trong cột — Trứng tách tái/chín, Khác ghi tên thứ (Giò) — để nhãn và số không vỡ dòng.
function NoiDung({ data, thu, chon, doi, chonDon, doiDon, moChonSo, duocGhi, laChu }: {
  data?: BangVanHanh; thu: ThuThem[]; chon: number[]; doi: (ids: number[]) => void; chonDon: number[]; doiDon: (ids: number[]) => void; moChonSo?: (p: Phien) => void; duocGhi: boolean; laChu: boolean;
}) {
  // Đọc hàng chờ ở đây (gắn từ lần đầu) để khối Từng bàn dùng chung bản đọc, không kéo lại khi nó gắn sau.
  const hang = useHangChoChuQuan();
  const waiting = data?.sessions.filter((p) => p.service_group === "waiting") ?? [];
  const serving = data?.sessions.filter((p) => p.service_group === "serving").sort((a, b) => Math.min(...a.tables.map((t) => t.dining_table_id)) - Math.min(...b.tables.map((t) => t.dining_table_id))) ?? [];
  // VDB-02 A4: *Cộng thử* ở thẻ bàn dùng chính hai danh sách của *Thử thêm bàn* và *Cộng thử đơn*, nên mọi nơi cùng một kết quả. Bàn có lượt
  // chờ duyệt thì cộng các lượt ấy; bàn chưa ra món nào mà không có lượt chờ thì cộng cả bàn.
  const maDon = (m: Muc) => m.don.map((d) => d.sales_order_id);
  const bat = (m: Muc) => m.don.length ? maDon(m).every((x) => chonDon.includes(x)) : !!m.phien && chon.includes(m.phien.table_session_id);
  const congThu = { bat, doi: (m: Muc) => {
    if (m.don.length) doiDon(bat(m) ? chonDon.filter((x) => !maDon(m).includes(x)) : [...new Set([...chonDon, ...maDon(m)])]);
    else if (m.phien) { const id = m.phien.table_session_id; doi(bat(m) ? chon.filter((x) => x !== id) : [...chon, id]); }
  } };
  return <>
    {data && <><BepCanLam data={data} serving={serving} waiting={waiting} thu={thu} chon={chon} doi={doi} />
      <TungBan data={data} hang={hang.data} congThu={congThu} duocGhi={duocGhi} laChu={laChu} moChonSo={moChonSo} /></>}
    {/* T-523: đọc riêng GET /table-sessions/feedback, nên vẫn hiện khi bảng bàn lỗi. Cuối trang, sau Từng bàn (chủ repo 2026-12-23). */}
    <KhoiNhanXet bang={data} duocGhi={duocGhi} laChu={laChu} />
  </>;
}
// VH3-02 (ADR-176, bản thử v3 ThanhConThieu): thanh dính dưới đầu trang là nơi duy nhất bày tổng còn thiếu năm cột. Số lớn =
// cộng `missing` theo cột của bàn đang phục vụ, cộng thêm bàn và đơn đang cộng thử (+N thay *đặt N*); dòng nhỏ *đặt N* = cộng `ordered`.
// Chỉ cộng đếm, không tiền. Chưa có bản đọc (lỗi hay đang đọc lần đầu) thì năm ô hiện –, hàng chờ vẫn chạy riêng (T-334).
// Thay bốn thẻ số và thanh nhảy của VH-04. Chạm ô tới khối Bếp cần làm (VH3-06, thay Tổng thiếu theo bàn).
function ThanhConThieu({ data, thu }: { data?: BangVanHanh; thu: ThuThem[] }) {
  const tatCa = data?.sessions.filter((p) => p.service_group === "serving").flatMap((p) => p.items) ?? [];
  const them = thu.flatMap((t) => t.items);
  return <nav className="vh-thanh-thieu" aria-label="Còn thiếu — chạm để tới Bếp cần làm">{cotTongThieu.map((c) => {
    if (!data) return <a key={c} href="#vh-bep" data-cot={c} className="zero" aria-label={`${c}: chưa đọc được số còn thiếu`}>
      <span>{c}</span><span className="o"><strong>–</strong></span></a>;
    const its = thuCot(tatCa, c), phu = cong(thuCot(them, c), "missing");
    const v = cong(its, "missing") + phu, dat = cong(its, "ordered");
    const nhieu = cong(its.filter((i) => i.extra_filling), "missing");
    return <a key={c} href="#vh-bep" data-cot={c} className={v ? undefined : "zero"}
      aria-label={`${c}: còn thiếu ${v}${phu ? `, gồm ${phu} cộng thử` : `, đặt ${dat}`}${nhieu ? `, ${nhieu} cái nhiều nhân` : ""} — xem Bếp cần làm`}>
      <span>{c}</span>
      <span className="o"><strong>{v}</strong><small>{phu ? <em>+{phu}</em> : `đặt ${dat}`}</small>{nhieu > 0 && <span className="pill-nhieu">{nhieu} nhiều</span>}</span>
    </a>;
  })}</nav>;
}

export function TrangVanHanh() {
  return <TinHieuProvider duong="/counter/events">
    <NoiDungTrangVanHanh />
  </TinHieuProvider>;
}

function ChamTinHieu() {
  const trangThai = useTrangThaiTinHieu();
  const dut = trangThai === "dut";
  return <span className={`vh-live${dut ? " off" : ""}`}><i aria-hidden="true" /><span>{trangThai === "song" ? "Đang nhận tín hiệu" : dut ? "Đang nối lại…" : "Đang nối…"}</span></span>;
}

// Báo đầu trang về nhận đơn (VH-03): đọc cùng khoá hàng chờ với nhóm Duyệt, không thêm lời đọc thứ hai.
function BaoNhanDon() {
  const hang = useHangChoChuQuan();
  const api = useApi();
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  const [bao, setBao] = useState("");
  async function moLai() {
    if (chot.current) return;
    chot.current = true; setDangGhi(true); setBao("");
    try {
      const r = await call(api.POST("/shop-blind/reopening"));
      setBao(r.ok ? "Đã mở lại nhận đơn." : loiVanHanh(r.failure));
      await qc.invalidateQueries();
    } finally { chot.current = false; setDangGhi(false); }
  }
  return <>
    {hang.data?.paused_since && <Alert className="vh-bao" role="alert"><AlertDescription><b className="block">Quán đang tạm dừng nhận đơn từ {gioPhut(hang.data.paused_since)}</b></AlertDescription></Alert>}
    {hang.data?.blind_since && <Alert className="vh-bao" role="alert"><AlertDescription>
      <b className="block">Quán đang không thấy đơn từ {gioPhut(hang.data.blind_since)}</b>
      <span className="block">Cần người bấm mở lại trước khi khách đặt món.</span>
      <Button className="vh-primary vh-bao-nut" disabled={dangGhi} onClick={() => void moLai()}>Mở lại nhận đơn</Button>
    </AlertDescription></Alert>}
    {bao && <p role="status">{bao}</p>}
  </>;
}

function NoiDungTrangVanHanh() {
  const query = useBangVanHanh();
  const phien = usePhien();
  const duocGhi = !phien.isError && !!phien.data?.ok && (phien.data.data.is_owner || phien.data.data.counter_duty_id != null);
  const [chonSo, setChonSo] = useState<Phien | null>(null);
  const [ketQua, setKetQua] = useState("");
  // VH3-04: ngăn Chọn số mở từ nhóm Bàn đang phục vụ và ngăn Bắt đầu phục vụ; chỉ chủ quán hoặc người đứng quầy, bàn một mã.
  const moChonSo = duocGhi ? (p: Phien) => { setKetQua(""); setChonSo(p); } : undefined;
  // Bàn và đơn (VH3-10) đang cộng thử: giữ ở đây vì thanh còn thiếu (VH3-02), Việc tiếp theo và Bếp cần làm cùng đọc. Chỉ trên màn, không ghi gì.
  const data = query.data;
  const [chon, doi] = useState<number[]>([]);
  const [banTruoc, doiBanTruoc] = useState(data);
  const waiting = data?.sessions.filter((p) => p.service_group === "waiting") ?? [];
  // Điều chỉnh cùng render khi bản đọc đổi để lựa chọn cũ không sống lại ở lần đọc sau.
  if (data !== banTruoc) {
    doiBanTruoc(data);
    doi(chon.filter((id) => waiting.some((p) => p.table_session_id === id)));
  }
  // Đơn rời hàng chờ (đã duyệt, từ chối) thì thôi cộng: lọc lúc dùng, mã đơn không quay lại hàng chờ.
  const hang = useHangChoChuQuan();
  const [chonDon, doiDon] = useState<number[]>([]);
  const thu = data ? [...waiting.filter((p) => chon.includes(p.table_session_id)).map(thuBan),
    ...(hang.data?.orders ?? []).filter((d) => d.dining_table_id != null && chonDon.includes(d.sales_order_id)).sort(theoGioNhan).map((d) => thuDon(d, data))] : [];
  // Lề âm chỉ từ sm: khung chủ quán dưới sm không lề ngang (01-khung-fe §6 *Bề rộng điện thoại*), từ sm là p-6 (VH-12).
  const goc = useRef<HTMLDivElement>(null);
  const [caoThanh, setCaoThanh] = useState(100);
  // Đo thanh còn thiếu (VH3-03): dòng kết quả cộng thử dính ngay dưới thanh, khối cuộn tới không bị che.
  useEffect(() => {
    const thanh = goc.current?.querySelector<HTMLElement>(".vh-thanh-thieu");
    if (!thanh || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setCaoThanh(thanh.offsetHeight));
    ro.observe(thanh);
    return () => ro.disconnect();
  }, []);
  return <div ref={goc} className="trang-van-hanh -mb-3 sm:-mx-2 sm:-mb-2 min-w-0 max-w-7xl space-y-2" style={{ "--vh-thanh-h": `${caoThanh}px` } as CSSProperties}>
    <header className="vh-dau">
      <div className="min-w-0 flex-1">
        <h1>Vận hành</h1>
        <p>{query.data && <span>Ngày bán {ngayBan(query.data.sale_date)} · đọc lúc <time dateTime={query.data.read_at}>{gio(query.data.read_at)}</time></span>}<ChamTinHieu /></p>
      </div>
      <Button variant="outline" size="icon" className="vh-icon-btn" aria-label="Đọc lại tình hình bàn" aria-busy={query.isFetching} disabled={query.isFetching} onClick={() => void query.refetch()}><RotateCw aria-hidden="true" /></Button>
    </header>
    <BaoMatKetNoi className="vh-bao-dut" tieuDe={query.data ? `Mất kết nối — đang hiện bản đọc lúc ${gioPhut(query.data.read_at)}` : "Mất kết nối"} moTa="Máy tự nối lại. Số trên màn có thể đã cũ." />
    <BaoNhanDon />
    <ThanhConThieu data={data} thu={thu} />
    <ViecTiepTheo data={data} thu={thu} boChon={() => { doi([]); doiDon([]); }} chonDon={chonDon} doiDon={doiDon} duocGhi={duocGhi}
      laChu={!!phien.data?.ok && phien.data.data.is_owner} moChonSo={moChonSo} bao={setKetQua} />
    {query.isPending && <p role="status">{query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc tình hình bàn…"}</p>}
    {query.isError && <Alert className="vh-alert" role="alert"><AlertDescription>Chưa đọc được tình hình bàn. {loiVanHanh(query.error as unknown as ApiFailure)}{query.data && ` Đang hiện bản đọc trước, lúc ${gio(query.data.read_at)}.`}</AlertDescription></Alert>}
    {query.data && query.isFetching && <p role="status">Đang đọc lại tình hình bàn…</p>}
    <NoiDung data={data} thu={thu} chon={chon} doi={doi} chonDon={chonDon} doiDon={doiDon} moChonSo={moChonSo} duocGhi={duocGhi} laChu={!!phien.data?.ok && phien.data.data.is_owner} />
    {ketQua && <p role="status" aria-label="Kết quả đem ra">{ketQua}</p>}
    {chonSo && duocGhi && <NganChonSo phien={chonSo} dong={() => setChonSo(null)} bao={setKetQua} />}
  </div>;
}
