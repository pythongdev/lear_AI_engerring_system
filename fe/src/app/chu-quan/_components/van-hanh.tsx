"use client";

import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ChevronDown, QrCode, RotateCw, ShoppingBag, Truck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { usePhien } from "@/lib/auth/session";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { loiRaBan } from "@/app/quay/san-xuat/du-lieu-ra-ban";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { BaoMatKetNoi, TinHieuProvider, useTrangThaiTinHieu } from "@/lib/realtime/tin-hieu";
import { cotVanHanh, tenCot, tenThu, type CotVanHanh, type ThuVanHanh } from "./cot-van-hanh";
import { useBangVanHanh, useHangChoChuQuan, useBanQuan, loiVanHanh, type BangVanHanh, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { nhanBan, soBan, tenBanHien } from "./nhan-ban";
import { KhoiThuTien } from "./thu-tien-ban";
import { NganBatDauPhucVu } from "./bat-dau-phuc-vu";
import "./van-hanh.css";

type Phien = BangVanHanh["sessions"][number];
type CotHienThi = CotVanHanh | "Giò";
const cotTongThieu = ["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"] as const;
const nhanBanNgan = (p: Phien) => p.tables.map((b) => /^\d+$/.test(b.label.trim()) ? `B${soBan(b.label)}` : b.label.trim()).join(" + ");
const gio = (s: string) => new Date(s).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false });
const gioPhut = (s: string) => gio(s).slice(0, 5);
// sale_date là ngày bán backend trả (YYYY-MM-DD); chỉ đảo thứ tự chữ, không qua Date để khỏi lệch múi giờ.
const ngayBan = (d: string) => d.split("-").reverse().join("/");
const cong = (items: ThuVanHanh[], field: "ordered" | "served" | "missing") => items.reduce((n, i) => n + i[field], 0);
const thuCot = (items: ThuVanHanh[], cot: CotHienThi) => items.filter((i) => {
  const viTri = cotVanHanh(i);
  return cot === "Giò" ? viTri.cot === "Khác" && viTri.dong === "Giò" : viTri.cot === cot;
});
const khung = "vh-card space-y-2";

type ChonDemRa = { phien: Phien; item: ThuVanHanh; ten: string };
function HopDemRa({ chon, dong, bao, docLai }: {
  chon: ChonDemRa; dong: () => void; bao: (s: string) => void; docLai: () => void;
}) {
  const api = useApi();
  const chot = useRef(false);
  const [ban, setBan] = useState(false);
  const [so, setSo] = useState<number | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [bang, setBang] = useState<{ rows: components["schemas"]["ProductionRow"][]; max: number } | null>(null);
  const [loiDoc, setLoiDoc] = useState(false);
  const { phien, item, ten } = chon;
  const maBan = phien.tables[0].dining_table_id;
  // Một lần đọc mới cho mỗi lần mở, không dùng lại bảng sản xuất trong cache.
  const doc = useRef<Promise<ApiResult<components["schemas"]["ProductionBoard"]>> | null>(null);
  useEffect(() => {
    let con = true;
    doc.current ??= call(api.GET("/production-board"));
    void doc.current.then((r) => {
      if (!con) return;
      if (!r.ok) { setLoiDoc(true); return; }
      const rows = r.data.rows.filter((h) => h.menu_component_id === item.menu_component_id &&
        h.filling_option_ids.length === item.filling_option_ids.length &&
        h.filling_option_ids.every((id, i) => id === item.filling_option_ids[i]) &&
        h.parts.some((p) => p.dining_table_id === maBan));
      const max = rows.length ? Math.min(item.missing, ...rows.flatMap((h) => h.parts.filter((p) => p.dining_table_id === maBan).map((p) => p.made))) : 0;
      setBang({ rows, max });
    });
    return () => { con = false; };
  }, [api, item, maBan]);
  async function gui() {
    if (chot.current || so === null || !bang) return;
    chot.current = true;
    setBan(true); setLoi(null);
    try {
      const r = await call(api.POST("/served-marks", { body: { dining_table_id: maBan,
        items: bang.rows.map((h) => ({ station_code: h.station_code, menu_component_id: h.menu_component_id,
          filling_option_ids: h.filling_option_ids, quantity: so })),
      } }));
      if (r.ok) {
        dong(); bao(`Đã ghi đem ra ${so} cái ${ten} cho ${nhanBan(phien)}.`); docLai();
      } else {
        setLoi(loiRaBan(r.failure));
        if (r.failure.kind === "rejected" && (r.failure.code === "served_quantity_exceeds_made" || r.failure.code.endsWith("_not_found"))) docLai();
      }
    } finally { chot.current = false; setBan(false); }
  }
  // VH-07: ngăn đáy theo bản thiết kế — một ngăn từ đầu tới lúc ghi; nút số chọn (aria-pressed), 0 là đóng; Xác nhận tắt tới khi chọn.
  return <NganDay open onOpenChange={(open) => { if (!open && !chot.current) dong(); }} className="trang-van-hanh"
    tieuDe={`${nhanBan(phien)} · ${ten}: đã đem ra mấy?`} nhanChan="Ghi đem ra"
    chan={<><Button variant="outline" disabled={ban} onClick={dong}>Huỷ</Button>
      <Button className="vh-primary" disabled={ban || so === null || !bang} aria-busy={ban} onClick={() => void gui()}>Xác nhận đem ra</Button></>}>
    {loiDoc ? <p role="alert">Chưa đọc được số đã làm.</p> : bang ? <>
      <p className="vh-muted">Chọn số cái đã đem ra; chọn 0 để đóng.</p>
      <div className="vh-so-chon" role="group" aria-label="Số cái đã đem ra">{Array.from({ length: bang.max + 1 }, (_, n) =>
        <Button key={n} variant="outline" aria-pressed={n === 0 ? undefined : so === n} disabled={ban} onClick={() => n === 0 ? dong() : setSo(n)}>{n === 0 ? "0 · Đóng" : n}</Button>)}</div>
      {bang.max < item.missing && <p>Còn {item.missing - bang.max} cái chưa làm xong.</p>}
      {so !== null && <p role="status">Quán đã đem ra {so} cái {ten} cho {nhanBan(phien)}. Còn thiếu sẽ từ {item.missing} xuống {item.missing - so}.</p>}
    </> : <p role="status">Đang đọc số đã làm…</p>}
    {loi && <p role="alert">{loi}</p>}
  </NganDay>;
}
// VH-05: Tổng thiếu theo bàn là thẻ năm ô (bản thiết kế BangThieuTheoBan → thẻ 5 ô). Số lớn = missing backend trả, dòng nhỏ
// = ordered; màn chỉ cộng đếm theo cột, không tính tiền. Trứng ghi thêm số theo loại (tái · chín) vì bếp cần biết — lệch có lý
// do so với bản thiết kế, ghi ở dòng §2. Ô có nhiều thứ (trứng hai loại, thịt thường + nhiều nhân) tách thành nhiều nút đem ra.
const demCot = (items: ThuVanHanh[], f: "ordered" | "served" | "missing") => cotTongThieu.reduce((n, c) => n + cong(thuCot(items, c), f), 0);
function CacO({ items, them = [], dat = true, demRa, phien }: {
  items: ThuVanHanh[]; them?: ThuVanHanh[]; dat?: boolean; phien?: Phien; demRa?: (chon: ChonDemRa) => void;
}) {
  return <div className="vh-cells">{cotTongThieu.map((c) => {
    const its = thuCot(items, c), phu = cong(thuCot(them, c), "missing");
    const v = cong(its, "missing") + phu, soDat = cong(its, "ordered");
    const nhieu = its.some((i) => i.extra_filling && i.missing > 0);
    const loai = c === "Trứng" ? its.filter((i) => i.missing > 0).map((i) => `${cotVanHanh(i).dong} ${i.missing}`).join(" · ") : "";
    const conThieu = its.filter((i) => i.missing > 0);
    const banHien = phien ? nhanBan(phien) : "";
    const nut = phien && demRa && conThieu.length > 0;
    return <div key={c} data-cot={c} className={`vh-o${v || soDat ? "" : " zero"}${nhieu ? " nhieu" : ""}${nut ? " tap" : ""}`}>
      <span>{c}</span>
      {nut ? conThieu.map((item) => <NutDemRa key={`${item.menu_component_id}-${item.filling_option_ids.join(",")}-${item.component_name}`} phien={phien} item={item}
        demRa={demRa} nhan={`${conThieu.length > 1 ? `${c === "Trứng" ? cotVanHanh(item).dong : item.extra_filling ? "nhiều" : "thường"} ` : ""}${item.missing}${item.extra_filling ? "*" : ""}`} ban={banHien} />)
        : <strong>{v}{nhieu && "*"}</strong>}
      {phu > 0 ? <em>+{phu}</em> : dat && <small>đặt {soDat}</small>}
      {loai && !nut && <small>{loai}</small>}
    </div>;
  })}</div>;
}
function NutDemRa({ phien, item, nhan, ban, demRa }: { phien: Phien; item: ThuVanHanh; nhan: string; ban: string; demRa: (chon: ChonDemRa) => void }) {
  const id = useId();
  return <>
    <Button className="o-so" variant="ghost" aria-label={`Đem ra ${ban} · ${tenThu(item)}`} aria-describedby={id}
      onClick={() => demRa({ phien, item, ten: tenThu(item) })}>{nhan}</Button>
    <span id={id} className="sr-only">khách đặt {item.ordered}, còn thiếu {item.missing}</span>
  </>;
}
function TheBan({ phien, history, demRa }: { phien: Phien; history: BangVanHanh["serve_history"]; demRa?: (chon: ChonDemRa) => void }) {
  const [baoDem, setBaoDem] = useState(false);
  const [moMon, setMoMon] = useState(false);
  const id = useId();
  const ban = nhanBan(phien);
  const ghep = phien.tables.length > 1;
  const thieu5 = demCot(phien.items, "missing") > 0;
  const duMon = !phien.items.some((i) => i.missing > 0);
  return <div className="vh-need" role="group" aria-label={ban}>
    <div className="vh-need-head"><h3>{ban}</h3>
      {duMon && <span className="vh-badge ok">✓ Đủ món</span>}
      {thieu5 && <Button variant="outline" size="sm" className="vh-sm" aria-pressed={baoDem} aria-label={`${baoDem ? "Xong báo đem ra" : "Báo đem ra"} ${ban}`} onClick={() => setBaoDem(!baoDem)}>{baoDem ? "Xong" : "Báo đem ra"}</Button>}
    </div>
    <p className="vh-need-sub">Khách đặt <b>{demCot(phien.items, "ordered")}</b> · đã ra <b>{demCot(phien.items, "served")}</b> · còn thiếu <b>{demCot(phien.items, "missing")}</b>
      <span>Tiền đơn <b>{tien(phien.order_total_vnd)}</b> · bánh đã ra <b>{tien(phien.served_amount_vnd)}</b></span></p>
    <CacO items={phien.items} phien={baoDem && !ghep ? phien : undefined} demRa={demRa} />
    <Button variant="ghost" className="vh-mon-btn" aria-expanded={moMon} aria-controls={id} aria-label={`${moMon ? "Ẩn" : "Hiện"} món đã đặt ${ban}`} onClick={() => setMoMon(!moMon)}>
      <ChevronDown aria-hidden="true" className="vh-chev" />{moMon ? "Ẩn món đã đặt" : "Hiện món đã đặt"}</Button>
    {moMon && <MonDaDat id={id} phien={phien} history={history} />}
  </div>;
}
// VH-06: ba phần của Hiện món đã đặt theo bản thiết kế. Không hiện tiền (bản thiết kế không có); *lúc HH:MM* của Khách gọi là
// first_ordered_at backend trả (VH-02), null thì không hiện — không suy ở FE (VH-01 a).
const chuLuaChon = (os: { option_name: string }[]) => os.map((o) => o.option_name.toLowerCase()).join(" · ");
function gomCua(d: Phien["lines"][number]) {
  if (d.portions?.length) return "gồm " + d.portions.map((p) => [p.quantity, p.item_name.toLowerCase(), chuLuaChon(p.options)].filter(Boolean).join(" ")).join(" + ");
  if (d.components.length > 1) return `${d.quantity > 1 ? "mỗi phần gồm" : "gồm"} ` + d.components.map((c) => `${c.quantity} ${c.component_name.toLowerCase()}`).join(" + ");
  return "";
}
const tenThanhPhan = (i: ThuVanHanh) => [i.component_name, chuLuaChon(i.options)].filter(Boolean).join(" · ");
function MonDaDat({ id, phien, history }: { id: string; phien: Phien; history: BangVanHanh["serve_history"] }) {
  const maBan = new Set(phien.tables.map((b) => b.dining_table_id));
  const ra = history.filter((h) => maBan.has(h.dining_table_id));
  const lan = lanCuaBan(history);
  return <div id={id} className="vh-mon">
    <h4>Khách gọi{phien.first_ordered_at && <span className="vh-muted"> · lúc <time dateTime={phien.first_ordered_at}>{gioPhut(phien.first_ordered_at)}</time></span>}</h4>
    {phien.lines.length ? <ul className="mon-goc">{phien.lines.map((d, i) => {
      const gom = gomCua(d), chon = chuLuaChon(d.options);
      return <li key={i}><b>{d.quantity}</b><div><strong>{d.item_name}</strong>{chon && ` · ${chon}`}{gom && <small>{gom}</small>}</div></li>;
    })}</ul> : <p className="vh-muted">Chưa có dòng món đã ghi.</p>}
    <h4>Tách theo thành phần <span className="vh-muted">· để theo dõi đã ra</span></h4>
    <ul className="mon-list">{phien.items.filter((i) => i.ordered > 0).map((i, k) => <li key={k}>
      <b>{i.ordered}</b><div>{tenThanhPhan(i)}<small>đã ra {i.served}{i.missing > 0 && ` · còn ${i.missing}`}</small></div>
      <span className="r">{i.missing > 0 ? <span className="vh-badge warn">◆ Còn {i.missing}</span> : <span className="vh-badge ok">✓ Đủ</span>}</span>
    </li>)}</ul>
    <h4>Đã đem ra</h4>
    {ra.length ? <ul className="mon-ra">{ra.map((h, k) => <li key={k}>
      <time dateTime={h.served_at}>{gioPhut(h.served_at)}</time> · {h.quantity} {h.component_name.toLowerCase()} · {h.person_name} <span className="vh-muted">(lần {lan(h)})</span>
    </li>)}</ul> : <p className="vh-muted">Chưa đem ra lần nào.</p>}
  </div>;
}
function BangThieuTheoBan({ serving, chon, history, demRa }: { serving: Phien[]; chon: Phien[]; history: BangVanHanh["serve_history"]; demRa?: (chon: ChonDemRa) => void }) {
  const tatCa = serving.flatMap((p) => p.items), them = chon.flatMap((p) => p.items);
  const [moBan, setMoBan] = useState(true);
  return <section id="vh-thieu" aria-label="Tổng thiếu theo bàn" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Tổng thiếu theo bàn</h2><a className="vh-hop" href="#vh-cong-thu"><ArrowDown aria-hidden="true" />Cộng thử</a></div>
    <p className="vh-note">Mỗi ô: số lớn là còn thiếu, dòng nhỏ là khách đặt từ đầu.</p>
    <div className="vh-need sum" role="group" aria-label="Tổng còn thiếu">
      <div className="vh-need-head"><h3>Tổng còn thiếu</h3><span className="vh-muted">{chon.length ? `cộng thử ${chon.length} bàn` : `${serving.length} bàn đang phục vụ`}</span></div>
      <p className="vh-need-sub">Khách đặt <b>{demCot(tatCa, "ordered")}</b> · đã ra <b>{demCot(tatCa, "served")}</b> · còn thiếu <b>{demCot(tatCa, "missing")}</b></p>
      <CacO items={tatCa} them={them} />
    </div>
    {chon.map((p) => <div key={p.table_session_id} className="vh-need trial" role="group" aria-label={`${nhanBan(p)} · cộng thử`}>
      <div className="vh-need-head"><h3>{nhanBan(p)}</h3><span className="vh-badge info">Cộng thử</span></div>
      <p className="vh-need-sub">Khách đặt <b>{demCot(p.items, "ordered")}</b> · chưa ra món</p>
      <CacO items={p.items} />
    </div>)}
    {!serving.length && <p>Chưa bàn nào đang phục vụ.</p>}
    {serving.length > 0 && <div className="vh-sub-head"><h3 className="vh-sub-h">Bàn đang phục vụ <span className="vh-muted">· {serving.length} bàn</span></h3>
      <NutAnHien mo={moBan} doi={() => setMoBan(!moBan)} ten="bàn đang phục vụ" vung="vh-thieu-ban" /></div>}
    <div id="vh-thieu-ban" hidden={!moBan} className="space-y-2">
      {serving.map((p) => <TheBan key={p.table_session_id} phien={p} history={history} demRa={demRa} />)}
    </div>
    <p className="vh-note">* nhiều nhân</p>
    <p className="vh-note">{demRa ? <>Bấm <b>Báo đem ra</b> ở một bàn rồi bấm ô còn thiếu để ghi số đã đem ra.</> : "Chỉ chủ quán hoặc người đang đứng quầy ghi được đem ra. Các ô này chỉ để xem."}</p>
    {demRa && serving.filter((p) => p.tables.length > 1).map((p) => <p key={p.table_session_id} className="vh-note">{nhanBan(p)}: bàn ghép, ghi đem ra ở màn Sản xuất của quầy.</p>)}
  </section>;
}
// VH-08: dòng gọn của bàn sắp phục vụ đếm `ordered` theo cột (bản thiết kế: "6 thịt · 4 mộc nhĩ · 2 trứng chín"), thay dòng
// món gọn theo lines của T-316 — chủ repo chốt bản thiết kế 2026-12-09. Chỉ đếm, không tính tiền.
function demGon(items: ThuVanHanh[]) {
  const dem = new Map<string, number>();
  for (const c of tenCot) for (const i of items) {
    const { cot, dong } = cotVanHanh(i);
    if (cot !== c || i.ordered === 0) continue;
    const nhan = cot === "Khác" ? dong.toLowerCase() : cot === "Trứng" ? `trứng ${dong}` : cot.toLowerCase();
    dem.set(nhan, (dem.get(nhan) ?? 0) + i.ordered);
  }
  return [...dem].map(([nhan, n]) => `${n} ${nhan}`).join(" · ");
}
const tenKenh = (don: HangChoChuQuan["orders"][number], tenBan: (id: number | null) => string | undefined) =>
  don.channel_code === "qr_table" ? tenBanHien(tenBan(don.dining_table_id) ?? (don.dining_table_id == null ? "" : `#${don.dining_table_id}`)) : don.channel_code === "delivery" ? "Giao tận nơi" : "Khách đến lấy";
function BieuTuongKenh({ kenh }: { kenh: string }) {
  const Icon = kenh === "qr_table" ? QrCode : kenh === "delivery" ? Truck : ShoppingBag;
  return <Icon aria-hidden="true" className="vh-kenh" />;
}
// VH-14 (chủ repo 2026-12-10): nút Ẩn/Hiện cả một vùng; mặc định mở, chỉ trên màn — ẩn không bỏ tick hay dữ liệu.
function NutAnHien({ mo, doi, ten, vung }: { mo: boolean; doi: () => void; ten: string; vung: string }) {
  return <button type="button" className="vh-an-hien" aria-expanded={mo} aria-controls={vung} aria-label={`${mo ? "Ẩn" : "Hiện"} ${ten}`} onClick={doi}>
    {mo ? "Ẩn" : "Hiện"}<ChevronDown aria-hidden="true" className="vh-chev" />
  </button>;
}
// Khối so sánh: mỗi bàn đã tick một hàng *Thêm* riêng (VH-13, chủ repo 2026-12-10); cùng phép cộng đếm `missing` theo năm cột với thẻ Tổng còn thiếu (cách đọc 5); chỉ trên màn.
function SoSanhCongThu({ serving, chon }: { serving: Phien[]; chon: Phien[] }) {
  if (!chon.length) return <div className="vh-so-sanh" role="status"><p className="vh-muted">Tick một bàn để xem tổng thiếu trước khi cộng, phần thêm vào và tổng sau khi cộng.</p></div>;
  const truoc = (c: CotHienThi) => cong(thuCot(serving.flatMap((p) => p.items), c), "missing");
  const them = (c: CotHienThi) => cong(thuCot(chon.flatMap((p) => p.items), c), "missing");
  const sau = (c: CotHienThi) => truoc(c) + them(c);
  const tong = (f: (c: CotHienThi) => number) => cotTongThieu.reduce((n, c) => n + f(c), 0);
  const hang = (nhan: string, f: (c: CotHienThi) => number, lop: string, dau = "") => <div className={`ss-row ${lop}`} role="row">
    <span className="ss-l" role="rowheader">{nhan}</span>
    {cotTongThieu.map((c) => <b key={c} role="cell" data-cot={c}>{f(c) ? `${dau}${f(c)}` : dau ? "–" : 0}</b>)}
    <b className="ss-t" role="cell" data-cot="Cộng">{dau}{tong(f)}</b>
  </div>;
  return <div className="vh-so-sanh" role="status">
    <div role="table" aria-label="So sánh tổng thiếu khi cộng thử">
      <div className="ss-row ss-h" role="row"><span className="ss-l" role="columnheader" />{cotTongThieu.map((c) => <span key={c} role="columnheader">{c}</span>)}<span className="ss-t" role="columnheader">Cộng</span></div>
      {/* T-472 (chủ repo 2026-12-14): kết quả *Sau khi cộng* lên đầu, rồi *Trước khi cộng*, rồi từng hàng *Thêm*. */}
      {hang("Sau khi cộng", sau, "ss-after")}
      {hang("Trước khi cộng", truoc, "")}
      {chon.map((p) => <Fragment key={p.table_session_id}>{hang(`Thêm ${nhanBanNgan(p)}`, (c) => cong(thuCot(p.items, c), "missing"), "ss-add", "+")}</Fragment>)}
    </div>
    <p className="ss-note">Tổng thiếu từ <b>{tong(truoc)}</b> lên <b>{tong(sau)}</b> (+{tong(them)}) nếu nhận {chon.length} bàn này. <a href="#vh-thieu">Xem ở Tổng thiếu</a></p>
  </div>;
}
// VH3-03: hàng chờ và nút duyệt/từ chối dời sang nhóm Duyệt của *Việc tiếp theo*; khối này còn phần bàn sắp phục vụ tới VH3-06.
function CongThuGhepDon({ waiting, serving, chon, doi, demRa }: { waiting?: Phien[]; serving: Phien[]; chon: number[]; doi: (ids: number[]) => void; demRa?: (chon: ChonDemRa) => void }) {
  const [moKhoi, setMoKhoi] = useState(true), [moCho, setMoCho] = useState(true);
  const [batDau, setBatDau] = useState<Phien | null>(null);
  const banChon = waiting?.filter((p) => chon.includes(p.table_session_id)) ?? [];
  return <section id="vh-cong-thu" aria-label="Cộng thử ghép đơn" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Cộng thử ghép đơn</h2><span className="vh-sec-act"><a className="vh-hop" href="#vh-thieu"><ArrowUp aria-hidden="true" />Tổng thiếu</a>
      <NutAnHien mo={moKhoi} doi={() => setMoKhoi(!moKhoi)} ten="Cộng thử ghép đơn" vung="vh-cong-thu-than" /></span></div>
    <div id="vh-cong-thu-than" hidden={!moKhoi} className="space-y-2">
    {!waiting && <p className="vh-muted">Chưa đọc được bàn sắp phục vụ.</p>}
    {waiting && <>
      <div className="vh-sub-head"><h3 className="vh-sub-h">Bàn sắp phục vụ <span className="vh-muted">· tick để cộng thử vào Tổng thiếu</span></h3>
        <NutAnHien mo={moCho} doi={() => setMoCho(!moCho)} ten="bàn sắp phục vụ" vung="vh-cho-than" /></div>
      <div id="vh-cho-than" hidden={!moCho} className="space-y-2">
      {!waiting.length && <p className="vh-muted">Chưa có bàn sắp phục vụ.</p>}
      {waiting.map((p) => {
        const id = `vh-chon-${p.table_session_id}`;
        // T-514: bàn một mã có nút Bắt đầu phục vụ (bếp làm xong, đem ra lần đầu); bàn ghép không có, như đem ra.
        return <div key={`ban-${p.table_session_id}`} className="vh-pick-row"><label className="choice vh-pick">
          <Checkbox className="vh-checkbox" aria-labelledby={`${id}-t`} aria-describedby={`${id}-g`} checked={chon.includes(p.table_session_id)}
            onCheckedChange={(checked) => doi(checked ? [...chon, p.table_session_id] : chon.filter((x) => x !== p.table_session_id))} />
          <span><strong id={`${id}-t`}>{nhanBan(p)} · {tien(p.order_total_vnd)}</strong><span id={`${id}-g`} className="vh-gon">{demGon(p.items)}</span></span>
        </label>
        {demRa && p.tables.length === 1 && <Button variant="outline" className="vh-sm vh-bat-dau" aria-label={`Bắt đầu phục vụ ${nhanBan(p)}`} onClick={() => setBatDau(p)}>Bắt đầu phục vụ</Button>}
        </div>;
      })}
      <SoSanhCongThu serving={serving} chon={banChon} />
      <div className="vh-pick-bar"><p role="status">Đã chọn {chon.length} bàn.</p><Button variant="outline" size="sm" className="vh-sm" disabled={!chon.length} onClick={() => doi([])}>Bỏ chọn hết</Button></div>
      <p className="vh-note">Cộng thử chỉ trên màn hình, không ghi gì vào đơn.</p>
      </div>
    </>}
    </div>
    {batDau && demRa && <NganBatDauPhucVu phien={batDau} dong={() => setBatDau(null)} demRa={demRa} />}
  </section>;
}
// VH3-03 (ADR-172, bản thử v3 ViecTiepTheo): khối đầu trang trả lời *bây giờ cần làm gì*, mỗi bước vòng đời một nhóm có nút
// Ẩn/Hiện riêng (mặc định mở, không nhớ qua lần mở trang). Bước này có nhóm Duyệt; nhóm Bàn đang phục vụ, Thu tiền, Dọn bàn
// đến ở VH3-04 · VH3-05. Không có nút Cộng thử trên đơn: hàng chờ không trả số cái theo cột (chủ repo 2026-12-22, task BE sau).
type DonCho = HangChoChuQuan["orders"][number];
// Lời từ chối của hai cửa duyệt · từ chối đơn; mất phản hồi không gửi lại ngầm (01-khung-fe §6 *Gửi*), mã lạ rơi về loiVanHanh.
function loiDuyetDon(f: ApiFailure) {
  if (f.kind === "no_response") return "Chưa rõ máy chủ đã ghi hay chưa. Hãy xem lại hàng chờ trước khi bấm lại.";
  if (f.kind === "rejected" && f.code === "not_on_counter_duty") return "Bạn chưa đứng quầy. Hãy nhận ca quầy trước khi duyệt đơn.";
  return loiVanHanh(f);
}
const monGon = (don: DonCho) => don.lines.map((d) => [d.quantity, d.item_name.toLowerCase(), chuLuaChon(d.options)].filter(Boolean).join(" ")).join(" · ");
function TheDon({ don, tenBan, duocGhi, dangGhi, duyet, tuChoi }: {
  don: DonCho; tenBan: (id: number | null) => string | undefined; duocGhi: boolean; dangGhi: boolean; duyet: () => void; tuChoi: () => void;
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
  </article>;
}
function KetQuaCongThu({ serving, chon, boChon }: { serving: Phien[]; chon: Phien[]; boChon: () => void }) {
  if (!chon.length) return <div className="vh-viec-thu" role="status" />;
  const truoc = demCot(serving.flatMap((p) => p.items), "missing"), them = demCot(chon.flatMap((p) => p.items), "missing");
  return <div className="vh-viec-thu" role="status">
    <p>Cộng thử {chon.map(nhanBanNgan).join(", ")}: bếp thiếu từ <b>{truoc}</b> lên <b>{truoc + them}</b> (+{them}).</p>
    <div className="vh-act2"><a className="vh-hop" href="#vh-thieu">Xem Tổng thiếu</a><Button variant="outline" className="vh-sm" onClick={boChon}>Bỏ cộng thử</Button></div>
  </div>;
}
function ViecTiepTheo({ data, chon, boChon, duocGhi }: { data?: BangVanHanh; chon: Phien[]; boChon: () => void; duocGhi: boolean }) {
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
  const [moKhoi, setMoKhoi] = useState(true), [moDuyet, setMoDuyet] = useState(true);
  const tenBan = (id: number | null) => data?.sessions.flatMap((p) => p.tables).find((b) => b.dining_table_id === id)?.label;
  const serving = data?.sessions.filter((p) => p.service_group === "serving") ?? [];
  const don = [...(hang.data?.orders ?? [])].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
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
  const soNhom = don.length ? 1 : 0;
  const thieu = demCot(serving.flatMap((p) => p.items), "missing");
  const the = (d: DonCho, tuNgan: boolean) => <TheDon key={d.sales_order_id} don={d} tenBan={tenBan} duocGhi={duocGhi} dangGhi={dangGhi}
    duyet={() => void gui("duyet", d.sales_order_id)} tuChoi={() => moTuChoi(d.sales_order_id, tuNgan)} />;
  return <section id="vh-viec" aria-label="Việc tiếp theo" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Việc tiếp theo{soNhom > 0 && <span className="vh-muted"> · {soNhom}</span>}</h2>
      <NutAnHien mo={moKhoi} doi={() => setMoKhoi(!moKhoi)} ten="việc tiếp theo" vung="vh-viec-than" /></div>
    {bao && <p role="status">{bao}</p>}
    <div id="vh-viec-than" hidden={!moKhoi}>
      <KetQuaCongThu serving={serving} chon={chon} boChon={boChon} />
      {hang.isPending && <p role="status">Đang đọc đơn chờ…</p>}
      {hang.isError && <p role="alert">Chưa đọc được đơn chờ. {loiVanHanh(hang.error as unknown as ApiFailure)} <Button variant="outline" onClick={() => void hang.refetch()}>Đọc lại đơn chờ</Button></p>}
      {hang.data && !soNhom && <p className="vh-muted">Không có việc chờ.{thieu > 0 && ` Bếp còn thiếu ${thieu} cái cho ${serving.length} bàn.`}</p>}
      {soNhom > 0 && <ul className="vh-viec">
        <li className="nhom" aria-label="Đơn chờ duyệt">
          <span className="vh-g warn" aria-hidden="true">◆</span>
          <span className="than"><b>{don.length} đơn chờ duyệt</b><small>Sớm nhất nhận lúc {gioPhut(don[0].created_at)} · bếp chưa làm khi chưa duyệt</small></span>
          <NutAnHien mo={moDuyet} doi={() => setMoDuyet(!moDuyet)} ten="các đơn chờ duyệt" vung="vh-viec-duyet" />
          <ul className="vh-viec-con" id="vh-viec-duyet" hidden={!moDuyet}>
            {don.map((d) => <li key={d.sales_order_id} aria-label={`Đơn ${d.sales_order_id}`}>
              <span className="than"><b><BieuTuongKenh kenh={d.channel_code} />Đơn {d.sales_order_id} · {tenKenh(d, tenBan)} · {tien(d.total_vnd)}</b>
                <small>Nhận <time dateTime={d.created_at}>{gioPhut(d.created_at)}</time>{d.lines.length > 0 && ` · ${monGon(d)}`}</small></span>
              {duocGhi && <div className="vh-hd">
                <Button className="vh-primary" disabled={dangGhi} aria-label={`Duyệt đơn ${d.sales_order_id}`} onClick={() => void gui("duyet", d.sales_order_id)}>Duyệt</Button>
                <Button variant="outline" disabled={dangGhi} aria-label={`Từ chối đơn ${d.sales_order_id}`} onClick={() => moTuChoi(d.sales_order_id, false)}>Từ chối</Button>
              </div>}
            </li>)}
            <li className="cuoi"><Button ref={nutChiTiet} variant="outline" className="vh-sm" onClick={() => setMoNgan(true)}>Xem chi tiết từng đơn</Button></li>
          </ul>
        </li>
      </ul>}
    </div>
    <NganDay open={moNgan && don.length > 0} onOpenChange={(open) => { if (!open) setMoNgan(false); }} className="trang-van-hanh"
      tieuDe={`Đơn chờ duyệt · ${don.length}`} nhanChan="Đơn chờ duyệt"
      onCloseAutoFocus={(e) => { if (tuChoi === null && nutChiTiet.current?.isConnected) { e.preventDefault(); nutChiTiet.current.focus(); } }}
      chan={<Button variant="outline" className="col-span-2" onClick={() => { setMoNgan(false); document.getElementById("vh-thieu")?.scrollIntoView(); }}>Xem Tổng thiếu</Button>}>
      <div className="space-y-2">{don.map((d) => the(d, true))}</div>
    </NganDay>
    <NganDay open={tuChoi !== null} onOpenChange={(open) => { if (!open && !dangGhi) dongTuChoi(); }} className="trang-van-hanh"
      tieuDe={`Từ chối đơn ${tuChoi?.id ?? ""}`} moTa="Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?" nhanChan="Từ chối đơn"
      chan={<><Button variant="outline" disabled={dangGhi} onClick={dongTuChoi}>Giữ đơn</Button>
        <Button className="vh-danger" disabled={dangGhi} aria-busy={dangGhi} onClick={() => void gui("tu-choi", tuChoi!.id)}>Xác nhận từ chối</Button></>} />
  </section>;
}
// Mỗi mốc thời gian khác nhau của cùng mã bàn là một lần, tính từ cũ nhất. Dùng chung cho Lịch sử và Hiện món đã đặt.
function lanCuaBan(history: BangVanHanh["serve_history"]) {
  const moc = new Map<number, number[]>();
  for (const h of history) {
    const ds = moc.get(h.dining_table_id) ?? [];
    const t = Date.parse(h.served_at);
    if (!ds.includes(t)) ds.push(t);
    moc.set(h.dining_table_id, ds);
  }
  for (const ds of moc.values()) ds.sort((a, b) => a - b);
  return (h: BangVanHanh["serve_history"][number]) => moc.get(h.dining_table_id)!.indexOf(Date.parse(h.served_at)) + 1;
}
// VH-09: ba khối cuối là danh sách gập (<details>), không còn bảng. Số đặt/đã ra/thiếu là phép đếm trên items backend trả;
// tiền hiện nguyên từng bàn, không cộng (bỏ hàng Tổng của bảng cũ). Bàn đang phục vụ giữ Canh và Khác (T-318, T-326).
function MucGap({ tom, dem, children, className = "" }: { tom: ReactNode; dem: ReactNode; children: ReactNode; className?: string }) {
  return <details className={`vh-list ${className}`}>
    <summary>{tom}<span className="vh-dem">{dem}</span><ChevronDown aria-hidden="true" className="vh-chev" /></summary>
    {children}
  </details>;
}
// VH-15: chip một dòng cho mỗi thứ trong cột — Trứng tách tái/chín, Khác ghi tên thứ (Giò) — để nhãn và số không vỡ dòng.
function ChipCot({ items, c }: { items: ThuVanHanh[]; c: CotVanHanh }) {
  const goc = thuCot(items, c).filter((i) => i.ordered > 0);
  const nhom = c === "Trứng" || c === "Khác" ? [...new Set(goc.map((i) => cotVanHanh(i).dong))] : [""];
  return <>{nhom.map((dong) => {
    const a = goc.filter((i) => !dong || cotVanHanh(i).dong === dong);
    const nhieu = a.some((i) => i.extra_filling && i.missing > 0);
    return <li key={dong} data-cot={c} data-dong={dong || undefined} className={nhieu ? "nhieu" : undefined}>
      <span>{c === "Khác" ? dong : dong ? `${c} ${dong}` : c}</span><b>{cong(a, "ordered")}{nhieu && "*"} / {cong(a, "served")}</b>
    </li>;
  })}</>;
}
function KhoiBanDangPhucVu({ serving, cot }: { serving: Phien[]; cot: readonly CotVanHanh[] }) {
  return <section id="vh-phuc-vu" aria-label="Bàn đang phục vụ" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Bàn đang phục vụ</h2><span className="vh-muted">{serving.length} bàn</span></div>
    {serving.map((p) => {
      const thieu = cong(p.items, "missing");
      return <MucGap key={p.table_session_id} tom={<h3>{nhanBan(p)}</h3>} dem={thieu ? <>thiếu <b>{thieu}</b></> : "đủ món"}>
        <dl className="vh-svc">
          <div><dt>Đặt</dt><dd>{cong(p.items, "ordered")}</dd></div><div><dt>Đã ra</dt><dd>{cong(p.items, "served")}</dd></div>
          <div><dt>Còn thiếu</dt><dd>{thieu}</dd></div><div><dt>Tiền đơn</dt><dd>{tien(p.order_total_vnd)}</dd></div>
          <div className="rong"><dt>Tiền bánh đã ra</dt><dd>{tien(p.served_amount_vnd)}</dd></div>
        </dl>
        <ul className="vh-svc-cols" aria-label={`${nhanBan(p)} · đặt / đã ra theo cột`}>{cot.filter((c) => cong(thuCot(p.items, c), "ordered") > 0).map((c) =>
          <ChipCot key={c} items={p.items} c={c} />)}</ul>
        <p className="vh-note">Mỗi ô: đặt / đã ra.</p>
      </MucGap>;
    })}
  </section>;
}
const trangThaiBan = {
  serving: ["Đang phục vụ", "serving", "●"], waiting: ["Sắp phục vụ", "waiting", "◆"],
  no_order: ["Đã mở, chưa gọi", "open", "◌"], cleaning: ["Chờ dọn", "cleaning", "△"], empty: ["Còn trống", "vacant", "○"],
} as const;
// Nhãn bàn chỉ gồm chữ số thì đệm hai chữ số như bản thiết kế; nhãn khác giữ nguyên.
// T-512: empty_tables gộp cả bàn chờ dọn; trạng thái needs_cleaning đọc ở GET /dining-tables (cùng khoá màn quầy).
function SoDoBan({ data }: { data: BangVanHanh }) {
  const choDon = new Set(useBanQuan().data?.tables.filter((b) => b.state === "needs_cleaning").map((b) => b.dining_table_id));
  const ban = [...data.sessions.flatMap((p) => p.tables.map((b) => ({ ...b, nhom: p.service_group }))),
    ...data.empty_tables.map((b) => ({ ...b, nhom: choDon.has(b.dining_table_id) ? "cleaning" as const : "empty" as const }))].sort((a, b) => a.dining_table_id - b.dining_table_id);
  return <section id="vh-so-do" aria-label="Sơ đồ bàn" className={`${khung} vh-khoi`}>
    <MucGap tom={<h2>Sơ đồ bàn</h2>} dem={`${ban.length} bàn`}>
      <ul aria-label="Các bàn" className="table-map">{ban.map((b) => {
        const [chu, lop, hinh] = trangThaiBan[b.nhom];
        return <li key={b.dining_table_id} className={`table-tile ${lop}`}><strong>{soBan(b.label)}</strong><i aria-hidden="true">{hinh}</i><span>{chu}</span></li>;
      })}</ul>
      <p className="vh-legend" aria-label="Chú giải">{Object.values(trangThaiBan).map(([chu, lop, hinh]) => <span key={lop} className={`vh-badge ${lop}`}>{hinh} {chu}</span>)}</p>
    </MucGap>
  </section>;
}
// VH-23: giờ hiện HH:MM như bản thiết kế; "lần N" vẫn đếm theo mốc đầy đủ backend trả (lanCuaBan), không theo phút.
function LichSuDemRa({ history }: { history: BangVanHanh["serve_history"] }) {
  const lan = lanCuaBan(history);
  const soLan = new Set(history.map((h) => `${h.dining_table_id}@${Date.parse(h.served_at)}`)).size;
  const theoBan = [...new Set(history.map((h) => h.table_label))];
  const banLs = (nhan: string) => tenBanHien(nhan);
  // VH-24: có lựa chọn backend chụp (serve_history[].options) thì chỉ ghi lựa chọn như bản thiết kế (*Bàn 01 · Thịt*);
  // không có lựa chọn thì ghi tên thành phần.
  const mon = (h: BangVanHanh["serve_history"][number]) => h.options.length ? h.options.map((o) => o.option_name).join(" · ") : h.component_name;
  return <section id="vh-lich-su" aria-label="Lịch sử phục vụ" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Lịch sử phục vụ</h2></div>
    {!history.length ? <p className="vh-muted">Chưa có lần đem ra nào hôm nay.</p> : <>
      <MucGap tom={<h3>Lịch sử đem ra</h3>} dem={`${soLan} lần`}>
        <ul className="vh-rows" aria-label="Lịch sử đem ra">{history.map((h, i) => <li key={i}>
          <time dateTime={h.served_at}>{gioPhut(h.served_at)}</time>
          <div>{banLs(h.table_label)} · {mon(h)}<small>{h.person_name} · lần {lan(h)} của bàn</small></div>
          <span className="r"><b>{h.quantity}</b> cái</span>
        </li>)}</ul>
      </MucGap>
      <MucGap tom={<h3>Lịch sử theo bàn</h3>} dem={`${theoBan.length} bàn`}>
        <ul className="vh-rows" aria-label="Lịch sử theo bàn">{theoBan.map((ban) => <li key={ban} className="khoi"><b>{banLs(ban)}</b>
          {history.filter((h) => h.table_label === ban).map((h, i) => <small key={i}>Lần {lan(h)} · {gioPhut(h.served_at)} · {mon(h)} · {h.quantity} cái · {h.person_name}</small>)}
        </li>)}</ul>
      </MucGap>
    </>}
  </section>;
}
function NoiDung({ data, chon, doi, demRa, duocGhi = false, laChu = false }: {
  data?: BangVanHanh; chon: number[]; doi: (ids: number[]) => void; demRa?: (chon: ChonDemRa) => void; duocGhi?: boolean; laChu?: boolean;
}) {
  const waiting = data?.sessions.filter((p) => p.service_group === "waiting") ?? [];
  const serving = data?.sessions.filter((p) => p.service_group === "serving").sort((a, b) => Math.min(...a.tables.map((t) => t.dining_table_id)) - Math.min(...b.tables.map((t) => t.dining_table_id))) ?? [];
  const cot = tenCot.filter((c) => c !== "Khác" || data?.sessions.some((p) => p.items.some((i) => cotVanHanh(i).cot === "Khác")));
  return <>
    {/* T-318 bỏ cột Khác (2026-11-11), T-326 thay cột Canh bằng cột Giò (2026-11-12) — chủ repo; Bàn đang phục vụ giữ tenCot. */}
    {data && <BangThieuTheoBan serving={serving} chon={waiting.filter((p) => chon.includes(p.table_session_id))} history={data.serve_history} demRa={demRa} />}
    {data && <KhoiThuTien data={data} duocGhi={duocGhi} laChu={laChu} />}
    <CongThuGhepDon waiting={data ? waiting : undefined} serving={serving} chon={chon} doi={doi} demRa={demRa} />
    {data && <><KhoiBanDangPhucVu serving={serving} cot={cot} /><SoDoBan data={data} /><LichSuDemRa history={data.serve_history} /></>}
  </>;
}
// VH3-02 (ADR-172, bản thử v3 ThanhConThieu): thanh dính dưới đầu trang là nơi duy nhất bày tổng còn thiếu năm cột. Số lớn =
// cộng `missing` theo cột của bàn đang phục vụ, cộng thêm bàn đang cộng thử (+N thay *đặt N*); dòng nhỏ *đặt N* = cộng `ordered`.
// Chỉ cộng đếm, không tiền. Chưa có bản đọc (lỗi hay đang đọc lần đầu) thì năm ô hiện –, hàng chờ vẫn chạy riêng (T-334).
// Thay bốn thẻ số và thanh nhảy của VH-04. Chạm ô tới khối Tổng thiếu theo bàn — VH3-06 đổi khối ấy thành Bếp cần làm.
function ThanhConThieu({ data, chon }: { data?: BangVanHanh; chon: Phien[] }) {
  const tatCa = data?.sessions.filter((p) => p.service_group === "serving").flatMap((p) => p.items) ?? [];
  const them = chon.flatMap((p) => p.items);
  return <nav className="vh-thanh-thieu" aria-label="Còn thiếu — chạm để tới Tổng thiếu theo bàn">{cotTongThieu.map((c) => {
    if (!data) return <a key={c} href="#vh-thieu" data-cot={c} className="zero" aria-label={`${c}: chưa đọc được số còn thiếu`}>
      <span>{c}</span><span className="o"><strong>–</strong></span></a>;
    const its = thuCot(tatCa, c), phu = cong(thuCot(them, c), "missing");
    const v = cong(its, "missing") + phu, dat = cong(its, "ordered");
    const nhieu = cong(its.filter((i) => i.extra_filling), "missing");
    return <a key={c} href="#vh-thieu" data-cot={c} className={v ? undefined : "zero"}
      aria-label={`${c}: còn thiếu ${v}${phu ? `, gồm ${phu} cộng thử` : `, đặt ${dat}`}${nhieu ? `, ${nhieu} cái nhiều nhân` : ""} — xem Tổng thiếu theo bàn`}>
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

// Báo đầu trang về nhận đơn (VH-03): đọc cùng khoá hàng chờ với Cộng thử ghép đơn, không thêm lời đọc thứ hai.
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
  const [chonDemRa, setChonDemRa] = useState<ChonDemRa | null>(null);
  const [ketQua, setKetQua] = useState("");
  // Bàn đang cộng thử: giữ ở đây vì thanh còn thiếu (VH3-02) và Tổng thiếu cùng đọc. Chỉ trên màn, không ghi gì.
  const data = query.data;
  const [chon, doi] = useState<number[]>([]);
  const [banTruoc, doiBanTruoc] = useState(data);
  const waiting = data?.sessions.filter((p) => p.service_group === "waiting") ?? [];
  // Điều chỉnh cùng render khi bản đọc đổi để lựa chọn cũ không sống lại ở lần đọc sau.
  if (data !== banTruoc) {
    doiBanTruoc(data);
    doi(chon.filter((id) => waiting.some((p) => p.table_session_id === id)));
  }
  // Lề âm chỉ từ sm: khung chủ quán dưới sm không lề ngang (01-khung-fe §6 *Bề rộng điện thoại*), từ sm là p-6 (VH-12).
  const dau = useRef<HTMLElement>(null);
  const [caoDau, setCaoDau] = useState(72);
  const [caoThanh, setCaoThanh] = useState(100);
  // Đo đầu trang và thanh còn thiếu (VH3-03): dòng kết quả cộng thử dính ngay dưới thanh, khối cuộn tới không bị che.
  useEffect(() => {
    const el = dau.current, thanh = el?.parentElement?.querySelector<HTMLElement>(".vh-thanh-thieu");
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => { setCaoDau(el.offsetHeight); if (thanh) setCaoThanh(thanh.offsetHeight); });
    ro.observe(el); if (thanh) ro.observe(thanh);
    return () => ro.disconnect();
  }, []);
  return <div className="trang-van-hanh -mb-3 sm:-mx-2 sm:-mb-2 min-w-0 max-w-7xl space-y-2" style={{ "--vh-dau-h": `${caoDau}px`, "--vh-thanh-h": `${caoThanh}px` } as CSSProperties}>
    <header ref={dau} className="vh-dau">
      <div className="min-w-0 flex-1">
        <h1>Vận hành</h1>
        <p>{query.data && <span>Ngày bán {ngayBan(query.data.sale_date)} · đọc lúc <time dateTime={query.data.read_at}>{gio(query.data.read_at)}</time></span>}<ChamTinHieu /></p>
      </div>
      <Button variant="outline" size="icon" className="vh-icon-btn" aria-label="Đọc lại tình hình bàn" aria-busy={query.isFetching} disabled={query.isFetching} onClick={() => void query.refetch()}><RotateCw aria-hidden="true" /></Button>
    </header>
    <BaoMatKetNoi className="vh-bao-dut" tieuDe={query.data ? `Mất kết nối — đang hiện bản đọc lúc ${gioPhut(query.data.read_at)}` : "Mất kết nối"} moTa="Máy tự nối lại. Số trên màn có thể đã cũ." />
    <BaoNhanDon />
    <ThanhConThieu data={data} chon={waiting.filter((p) => chon.includes(p.table_session_id))} />
    <ViecTiepTheo data={data} chon={waiting.filter((p) => chon.includes(p.table_session_id))} boChon={() => doi([])} duocGhi={duocGhi} />
    {query.isPending && <p role="status">{query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc tình hình bàn…"}</p>}
    {query.isError && <Alert className="vh-alert" role="alert"><AlertDescription>Chưa đọc được tình hình bàn. {loiVanHanh(query.error as unknown as ApiFailure)}{query.data && ` Đang hiện bản đọc trước, lúc ${gio(query.data.read_at)}.`}</AlertDescription></Alert>}
    {query.data && query.isFetching && <p role="status">Đang đọc lại tình hình bàn…</p>}
    <NoiDung data={data} chon={chon} doi={doi} duocGhi={duocGhi} laChu={!!phien.data?.ok && phien.data.data.is_owner} demRa={duocGhi ? (chon) => { setKetQua(""); setChonDemRa(chon); } : undefined} />
    {ketQua && <p role="status" aria-label="Kết quả đem ra">{ketQua}</p>}
    {chonDemRa && duocGhi && <HopDemRa chon={chonDemRa} dong={() => setChonDemRa(null)} bao={setKetQua} docLai={() => { void query.refetch(); }} />}
  </div>;
}
