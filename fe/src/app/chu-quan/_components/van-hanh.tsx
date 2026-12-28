"use client";

import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlignJustify, Check, ChevronDown, LayoutGrid, List, QrCode, RotateCw, Rows2, ShoppingBag, Truck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { tien } from "@/components/shared/dong-mon-da-ghi";
import { NganDay } from "@/components/shared/ngan-day";
import { usePhien } from "@/lib/auth/session";
import { useApi } from "@/lib/api/provider";
import { loiRaBan } from "@/app/quay/san-xuat/du-lieu-ra-ban";
import { call, type ApiFailure } from "@/lib/api/client";
import { BaoMatKetNoi, TinHieuProvider, useTrangThaiTinHieu } from "@/lib/realtime/tin-hieu";
import { banhNhanLa, cotVanHanh, demBanh, laBanh, tenCot, tenThu, type CotVanHanh, type ThuVanHanh } from "./cot-van-hanh";
import { useBangVanHanh, useCanGoiLai, useHangChoChuQuan, useBanQuan, useBangSanXuat, khoaSanXuatVanHanh, loiVanHanh, type BangSanXuat, type BangVanHanh, type BanQuan, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { nhanBan, soBan, tenBanHien } from "./nhan-ban";
import { phienCanThu, useThuTien } from "./thu-tien-ban";
import { NganBatDauPhucVu } from "./bat-dau-phuc-vu";
import { cauMoBan, choBaoLau } from "./gio-cho";
import { NhomCanGoiLai } from "./can-goi-lai";
import { NhomDonDangLam } from "./don-gap";
import { KhoiNhanXet } from "./nhan-xet-phien";
import "./van-hanh.css";

type Phien = BangVanHanh["sessions"][number];
type CotHienThi = CotVanHanh | "Giò";
const cotTongThieu = ["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"] as const;
const nhanNgan = (label: string) => /^\d+$/.test(label.trim()) ? `B${soBan(label)}` : label.trim();
const nhanBanNgan = (p: Phien) => p.tables.map((b) => nhanNgan(b.label)).join(" + ");
const gio = (s: string) => new Date(s).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false });
const gioPhut = (s: string) => gio(s).slice(0, 5);
// sale_date là ngày bán backend trả (YYYY-MM-DD); chỉ đảo thứ tự chữ, không qua Date để khỏi lệch múi giờ.
const ngayBan = (d: string) => d.split("-").reverse().join("/");
const cong = (items: ThuVanHanh[], field: "ordered" | "served" | "missing") => items.reduce((n, i) => n + i[field], 0);
const thuCot = (items: ThuVanHanh[], cot: CotHienThi) => items.filter((i) => {
  const viTri = cotVanHanh(i);
  return cot === "Giò" ? viTri.cot === "Khác" && viTri.dong === "Giò" : viTri.cot === cot;
});
// VDB-01: bánh, trứng, giò đếm một số; canh và nước chấm kể tên riêng ("7 cái · 2 canh"). `gon` bỏ chữ *cái* ở chỗ chật.
const phuCua = (items: ThuVanHanh[], f: "ordered" | "served" | "missing") => gonTheo(items.filter((i) => !laBanh(i)), f);
function cauSo(items: ThuVanHanh[], f: "ordered" | "served" | "missing", gon = false) {
  const n = demBanh(items, f), phu = phuCua(items, f);
  return [(n || !phu) && (gon ? `${n}` : `${n} cái`), phu].filter(Boolean).join(" · ");
}
const khung = "vh-card space-y-2";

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
// VH-05: thẻ bàn có năm ô (từ VH3-06 thẻ ở khối Từng bàn). Số lớn = missing backend trả, dòng nhỏ
// = ordered; màn chỉ cộng đếm theo cột, không tính tiền. Trứng ghi thêm số theo loại (tái · chín) vì bếp cần biết — lệch có lý
// do so với bản thiết kế, ghi ở dòng §2. Ô chỉ để xem; ghi đem ra ở nhóm Bàn đang phục vụ (VH3-04).
const demCot = (items: ThuVanHanh[], f: "ordered" | "served" | "missing") => cotTongThieu.reduce((n, c) => n + cong(thuCot(items, c), f), 0);
function CacO({ items, them = [], dat = true }: { items: ThuVanHanh[]; them?: ThuVanHanh[]; dat?: boolean }) {
  return <div className="vh-cells">{cotTongThieu.map((c) => {
    const its = thuCot(items, c), phu = cong(thuCot(them, c), "missing");
    const v = cong(its, "missing") + phu, soDat = cong(its, "ordered");
    const nhieu = its.some((i) => i.extra_filling && i.missing > 0);
    const loai = c === "Trứng" ? its.filter((i) => i.missing > 0).map((i) => `${cotVanHanh(i).dong} ${i.missing}`).join(" · ") : "";
    return <div key={c} data-cot={c} className={`vh-o${v || soDat ? "" : " zero"}${nhieu ? " nhieu" : ""}`}>
      <span>{c}</span>
      <strong>{v}{nhieu && "*"}</strong>
      {phu > 0 ? <em>+{phu}</em> : dat && <small>đặt {soDat}</small>}
      {loai && <small>{loai}</small>}
    </div>;
  })}</div>;
}
// T-546: thứ còn thiếu mà không thuộc ô nào của CacO (canh, nước chấm), để thẻ không ghi *còn thiếu* trong khi năm ô đều 0.
const thieuNgoaiO = (items: ThuVanHanh[]) => gonTheo(items.filter((i) => !cotTongThieu.some((c) => thuCot([i], c).length)), "missing");
// VH3-07 (ADR-176, bản thử v3 TheBan): khối *Từng bàn* — mọi thứ của một bàn ở một thẻ. Trạng thái suy từ `service_group`,
// `session_status`, `missing` cộng và bàn `needs_cleaning` (không thêm trạng thái backend). Một hàng nút theo trạng thái; người chỉ
// được xem không có nút ghi. Thẻ mang id `vh-ban-{phiên}` để *Xem bàn* ở Việc tiếp theo cuộn tới.
type TrangThai = "ra" | "du" | "thu" | "sap" | "don" | "chua";
const ST: Record<TrangThai, { chu: string; hinh: string }> = {
  ra: { chu: "Đang ra món", hinh: "●" }, du: { chu: "Đủ món", hinh: "✓" }, thu: { chu: "Chờ thanh toán", hinh: "₫" },
  sap: { chu: "Sắp phục vụ", hinh: "◆" }, don: { chu: "Chờ dọn", hinh: "△" }, chua: { chu: "Chưa gọi món", hinh: "◌" },
};
const THU_TU: TrangThai[] = ["ra", "thu", "du", "sap", "don", "chua"];
const LOC = ["tat-ca", "ra", "du", "thu", "sap", "don"] as const;
function trangThai(p: Phien): TrangThai {
  if (p.session_status === "awaiting_payment") return "thu";
  // Đủ món chỉ khi phiên đã `serving` (như phienCanThu: cửa tính tiền nhận phiên ấy); phiên chưa gọi món không lên Đủ món.
  if (p.service_group === "serving") return cong(p.items, "missing") > 0 ? "ra" : p.session_status === "serving" ? "du" : "chua";
  return p.service_group === "waiting" ? "sap" : "chua";
}
// Đếm theo cột như dòng gọn bàn sắp phục vụ (VH-08), với trường đếm chọn được: đặt hay đã ra.
function gonTheo(items: ThuVanHanh[], f: "ordered" | "served" | "missing") { return demGon(items.map((i) => ({ ...i, ordered: i[f] }))); }
type ViecThe = { tinhTien: (p: Phien) => void; moThu: (p: Phien) => void; daDon: (b: BanQuan) => void; dangGhi: boolean };
function TheBan({ phien, history, readAt, donCho, duocGhi, viec, moChonSo, batDau }: {
  phien: Phien; history: BangVanHanh["serve_history"]; readAt: string; donCho: HangChoChuQuan["orders"]; duocGhi: boolean;
  viec: ViecThe; moChonSo?: (p: Phien) => void; batDau: (p: Phien) => void;
}) {
  const [moMon, setMoMon] = useState(false);
  const id = useId();
  const ban = nhanBan(phien), tt = trangThai(phien), st = ST[tt], mot = phien.tables.length === 1;
  const D = demBanh(phien.items, "ordered"), R = demBanh(phien.items, "served"), T = cong(phien.items, "missing");
  const banh = phien.items.filter(laBanh), phuDat = phuCua(phien.items, "ordered"), phuRa = phuCua(phien.items, "served");
  const maBan = new Set(phien.tables.map((b) => b.dining_table_id));
  const don = donCho.filter((d) => d.dining_table_id != null && maBan.has(d.dining_table_id));
  const lan = new Set(history.filter((h) => maBan.has(h.dining_table_id)).map((h) => `${h.dining_table_id}@${Date.parse(h.served_at)}`)).size;
  const ngoaiO = thieuNgoaiO(phien.items);
  const nut = (chu: string, lam: () => void, chinh = false) => <Button key={chu} variant={chinh ? "default" : "outline"} className={chinh ? "vh-primary" : undefined}
    disabled={viec.dangGhi} aria-label={`${chu} ${ban}`} onClick={lam}>{chu}</Button>;
  const hanhDong = !duocGhi ? [] : tt === "sap" ? (moChonSo && mot ? [nut("Bắt đầu phục vụ", () => batDau(phien), true)] : [])
    : tt === "ra" ? [...(moChonSo && mot ? [nut("Đem ra", () => moChonSo(phien))] : []), nut("Tính tiền", () => viec.tinhTien(phien))]
    : tt === "du" ? [nut("Tính tiền", () => viec.tinhTien(phien), true)] : tt === "thu" ? [nut("Thu tiền", () => viec.moThu(phien), true)] : [];
  return <div id={`vh-ban-${phien.table_session_id}`} className="vh-need vh-ban vh-khoi" role="group" aria-label={tt === "sap" ? `${ban} · sắp phục vụ` : ban} data-tt={tt}>
    <div className="vh-need-head"><h3>{ban}</h3><span className={`vh-badge st-${tt}`}><span aria-hidden="true">{st.hinh}</span> {st.chu}</span></div>
    {tt === "chua" ? <>
      <p className="vh-need-sub">Đã mở bàn, chưa có món đã duyệt.</p>
      {don.map((d) => <p key={d.sales_order_id} className="vh-ban-don">◆ Đơn {d.sales_order_id} chờ duyệt · nhận lúc {gioPhut(d.created_at)}</p>)}
      {duocGhi && don.length > 0 && <div className="vh-hd mot"><Button variant="outline" aria-label={`Xem đơn của ${ban}`} onClick={() => document.getElementById("vh-viec")?.scrollIntoView()}>Xem đơn</Button></div>}
    </> : <>
      {phien.first_ordered_at && <p className="vh-need-sub"><time dateTime={phien.first_ordered_at}>{cauMoBan(phien.first_ordered_at, readAt)}</time>{tt === "sap" && " · chưa ra món"}</p>}
      {don.map((d) => <p key={d.sales_order_id} className="vh-ban-don">◆ Gọi thêm: đơn {d.sales_order_id} chờ duyệt</p>)}
      {tt === "sap" ? <p className="vh-need-sub">Đặt {D > 0 && <><b>{D}</b> cái: <span className="vh-gon">{demGon(banh)}</span></>}{D ? phuDat && <span className="block">Kèm {phuDat}</span> : phuDat}</p>
        : T > 0 ? <>
          {D > 0 && <div className="vh-tien-do"><span className="thanh" aria-hidden="true"><i style={{ width: `${D ? Math.round(R / D * 100) : 0}%` }} /></span>
            <small>Đã ra {R} / khách đặt {D} cái · còn thiếu {demBanh(phien.items, "missing")}</small></div>}
          <CacO items={phien.items} />
          {ngoaiO && <p className="vh-need-sub vh-ngoai-o">Còn {ngoaiO}</p>}
        </> : <p className="vh-need-sub">Đã ra đủ {R > 0 && <><b>{R}</b> cái: {gonTheo(banh, "served")}</>}{phuRa && `${R ? " · kèm " : ""}${phuRa}`}</p>}
      {tt === "thu" ? <>
        <p className="vh-ban-thu"><span>Phải thu</span><b>{tien(phien.served_amount_vnd)}</b></p>
        {T > 0 && <p className="vh-note">Còn thiếu {cauSo(phien.items, "missing")} chưa ra; thu tiền sẽ huỷ phần chưa ra, không thu phần ấy.</p>}
      </> : <p className="vh-ban-tien"><span className="vh-badge">Chưa tính tiền</span><span>{tt !== "sap" && <>Thu lúc này <b>{tien(phien.served_amount_vnd)}</b> · </>}{tt === "sap" ? "Cả đơn" : "cả đơn"} <b>{tien(phien.lines_total_vnd)}</b></span></p>}
      {hanhDong.length > 0 && <div className={`vh-hd${hanhDong.length === 1 ? " mot" : ""}`}>{hanhDong}</div>}
      <Button variant="ghost" className="vh-mon-btn" aria-expanded={moMon} aria-controls={id} aria-label={`${moMon ? "Ẩn" : "Hiện"} chi tiết ${ban}`} onClick={() => setMoMon(!moMon)}>
        <ChevronDown aria-hidden="true" className="vh-chev" />{moMon ? "Ẩn" : "Hiện"} chi tiết{tt !== "sap" && ` · ${lan} lần đem ra`}</Button>
      {moMon && <MonDaDat id={id} phien={phien} history={history} lichSu={tt !== "sap"} />}
    </>}
  </div>;
}
function TheChoDon({ b, duocGhi, viec }: { b: BanQuan; duocGhi: boolean; viec: ViecThe }) {
  const ban = tenBanHien(b.label);
  return <div id={`vh-ban-don-${b.dining_table_id}`} className="vh-need vh-ban vh-khoi" role="group" aria-label={ban} data-tt="don">
    <div className="vh-need-head"><h3>{ban}</h3><span className="vh-badge st-don"><span aria-hidden="true">△</span> Chờ dọn</span></div>
    <p className="vh-need-sub">Đã thu tiền · bàn chờ dọn.</p>
    {duocGhi && <div className="vh-hd mot"><Button className="vh-primary" disabled={viec.dangGhi} aria-label={`Đã dọn ${ban}`} onClick={() => viec.daDon(b)}>Đã dọn</Button></div>}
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
// VH-24 (dời từ Lịch sử ở VH3-07): có lựa chọn backend chụp thì ghi lựa chọn, không có thì ghi tên thành phần.
const monRa = (h: BangVanHanh["serve_history"][number]) => (h.options.length ? h.options.map((o) => o.option_name).join(" · ") : h.component_name).toLowerCase();
function MonDaDat({ id, phien, history, lichSu = true }: { id: string; phien: Phien; history: BangVanHanh["serve_history"]; lichSu?: boolean }) {
  const maBan = new Set(phien.tables.map((b) => b.dining_table_id));
  const ra = history.filter((h) => maBan.has(h.dining_table_id));
  const lan = lanCuaBan(history);
  const soLan = new Set(ra.map((h) => `${h.dining_table_id}@${Date.parse(h.served_at)}`)).size;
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
    {lichSu && <><h4>Đã đem ra <span className="vh-muted">· {soLan} lần</span></h4>
    {ra.length ? <ul className="mon-ra">{ra.map((h, k) => <li key={k}>
      <time dateTime={h.served_at}>{gioPhut(h.served_at)}</time> · {h.quantity} {monRa(h)} · {h.person_name} <span className="vh-muted">(lần {lan(h)})</span>
    </li>)}</ul> : <p className="vh-muted">Chưa đem ra lần nào.</p>}</>}
  </div>;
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
// VH3-07 (ADR-176, bản thử v3 TungBan + LocTrangThai): tiêu đề *Từng bàn · N bàn đang mở*, sáu ô lọc (hình + số + chữ, ô 0 tắt,
// `aria-pressed`), thẻ theo thứ tự trạng thái rồi mã bàn. Thay *Bàn đang phục vụ*, thẻ bàn của Tổng thiếu, *Lịch sử* (VH3-07 A5).
// VH3-08 (bản v3 `renderBan`): bốn dạng xem cùng danh sách — *Thẻ · Danh sách · Gọn · Sơ đồ*, mặc định Thẻ, không nhớ qua lần mở
// trang; Danh sách mở thẻ tại chỗ, Gọn và Sơ đồ chạm tên/ô thì về dạng Thẻ và cuộn tới thẻ. Sơ đồ bốn cột (VH3-01 câu 7), thay
// khối *Sơ đồ bàn* riêng.
type Muc = { k: string; id: string; tt: TrangThai; nhan: string; phien?: Phien; ban?: BanQuan };
const DANG = [["the", "Thẻ", Rows2], ["ds", "Danh sách", List], ["gon", "Gọn", AlignJustify], ["so-do", "Sơ đồ", LayoutGrid]] as const;
type Dang = (typeof DANG)[number][0];
const ST_TRONG = { chu: "Còn trống", hinh: "○" };
function tomTat(m: Muc, readAt: string, donCho: HangChoChuQuan["orders"]) {
  if (m.tt === "don" || !m.phien) return "đã thu tiền, chờ dọn";
  const p = m.phien, thieu = cauSo(p.items, "missing", true);
  if (m.tt === "chua") {
    const d = donCho.find((x) => p.tables.some((b) => b.dining_table_id === x.dining_table_id));
    return d ? `đơn ${d.sales_order_id} chờ duyệt` : "chưa gọi món";
  }
  if (m.tt === "sap") return `${cauSo(p.items, "ordered")}${p.first_ordered_at ? ` · chờ ${choBaoLau(p.first_ordered_at, readAt)}` : ""}`;
  if (m.tt === "ra") return `thiếu ${thieu} · chưa tính tiền`;
  if (m.tt === "du") return `đủ món · chưa tính tiền · thu lúc này ${tien(p.served_amount_vnd)}`;
  return `phải thu ${tien(p.served_amount_vnd)}${cong(p.items, "missing") ? ` · còn thiếu ${thieu}` : ""}`;
}
function soGon(m: Muc) {
  const p = m.phien; if (!p) return "";
  return m.tt === "ra" ? `thiếu ${cauSo(p.items, "missing", true)}` : m.tt === "thu" ? tien(p.served_amount_vnd)
    : m.tt === "sap" ? cauSo(p.items, "ordered") : m.tt === "du" ? tien(p.served_amount_vnd) : "";
}
function TungBan({ data, serving, waiting, donCho, duocGhi, laChu, moChonSo }: {
  data: BangVanHanh; serving: Phien[]; waiting: Phien[]; donCho: HangChoChuQuan["orders"]; duocGhi: boolean; laChu: boolean; moChonSo?: (p: Phien) => void;
}) {
  const [moBan, setMoBan] = useState(true);
  const [loc, setLoc] = useState<(typeof LOC)[number]>("tat-ca");
  const [dang, setDang] = useState<Dang>("the");
  const [moDs, setMoDs] = useState<string[]>([]);
  const [batDau, setBatDau] = useState<Phien | null>(null);
  const tt = useThuTien(laChu);
  const banQuan = useBanQuan();
  const viec: ViecThe = { tinhTien: (p) => void tt.tinhTien(p), moThu: tt.moThu, daDon: (b) => void tt.daDon(b), dangGhi: tt.dangGhi };
  const minBan = (p: Phien) => Math.min(...p.tables.map((b) => b.dining_table_id));
  const choDon = banQuan.data?.tables.filter((b) => b.state === "needs_cleaning") ?? [];
  const muc: Muc[] = [
    ...[...serving, ...waiting, ...data.sessions.filter((p) => p.service_group === "no_order")].map((p) => ({
      k: `p${p.table_session_id}`, id: `vh-ban-${p.table_session_id}`, tt: trangThai(p), nhan: nhanBan(p), phien: p }) as Muc),
    ...choDon.map((b): Muc => ({ k: `d${b.dining_table_id}`, id: `vh-ban-don-${b.dining_table_id}`, tt: "don", nhan: tenBanHien(b.label), ban: b })),
  ].sort((a, b) => THU_TU.indexOf(a.tt) - THU_TU.indexOf(b.tt)
    || (a.phien ? minBan(a.phien) : a.ban!.dining_table_id) - (b.phien ? minBan(b.phien) : b.ban!.dining_table_id));
  const dem = (k: (typeof LOC)[number]) => k === "tat-ca" ? muc.length : muc.filter((m) => m.tt === k).length;
  const locHien = loc !== "tat-ca" && !dem(loc) ? "tat-ca" : loc;
  const khop = (k: TrangThai) => locHien === "tat-ca" || locHien === k;
  const ds = muc.filter((m) => khop(m.tt));
  const so = dem("tat-ca");
  const the = (m: Muc) => m.phien
    ? <TheBan key={m.k} phien={m.phien} history={data.serve_history} readAt={data.read_at} donCho={donCho} duocGhi={duocGhi} viec={viec} moChonSo={moChonSo} batDau={setBatDau} />
    : <TheChoDon key={m.k} b={m.ban!} duocGhi={duocGhi} viec={viec} />;
  // Chạm tên ở Gọn hay ô ở Sơ đồ: về dạng Thẻ, bỏ lọc, cuộn tới thẻ sau khi vẽ lại.
  const toiThe = (id: string) => { setDang("the"); setLoc("tat-ca"); requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView?.({ block: "start" })); };
  // Nút nhanh = nút chính của thẻ (VH3-07 A3), một nút mỗi bàn; người chỉ được xem không có.
  const nhanh = (m: Muc) => {
    if (!duocGhi) return null;
    const p = m.phien, mot = p?.tables.length === 1;
    const n = (chu: string, ten: string, lam: () => void, chinh = false) => <Button size="sm" variant={chinh ? "default" : "outline"} className={chinh ? "vh-primary vh-nhanh" : "vh-nhanh"}
      disabled={viec.dangGhi} aria-label={`${ten} ${m.nhan}`} onClick={lam}>{chu}</Button>;
    if (m.tt === "sap" && p && mot && moChonSo) return n("Bắt đầu", "Bắt đầu phục vụ", () => setBatDau(p));
    if (m.tt === "ra" && p && mot && moChonSo) return n("Đem ra", "Đem ra", () => moChonSo(p));
    if (m.tt === "du" && p) return n("Tính tiền", "Tính tiền", () => viec.tinhTien(p));
    if (m.tt === "thu" && p) return n("Thu tiền", "Thu tiền", () => viec.moThu(p), true);
    if (m.tt === "don" && m.ban) return n("Đã dọn", "Đã dọn", () => viec.daDon(m.ban!));
    return null;
  };
  const g = (k: TrangThai) => <span className={`vh-g st-${k}`} aria-hidden="true">{ST[k].hinh}</span>;
  // Sơ đồ: mọi bàn của quán — bàn của phiên (bàn ghép tô cùng trạng thái), bàn trống, bàn chờ dọn — theo mã bàn.
  const maChoDon = new Set(choDon.map((b) => b.dining_table_id));
  const o = [...muc.filter((m) => m.phien).flatMap((m) => m.phien!.tables.map((b) => ({ b, m: m as Muc | undefined }))),
    ...data.empty_tables.map((b) => ({ b, m: maChoDon.has(b.dining_table_id) ? muc.find((x) => x.ban?.dining_table_id === b.dining_table_id) : undefined }))]
    .sort((a, b) => a.b.dining_table_id - b.b.dining_table_id);
  return <section id="vh-tung-ban" aria-label="Từng bàn" className={`${khung} vh-khoi`}>
    <div className="vh-sec-head"><h2>Từng bàn{so > 0 && <span className="vh-muted"> · {so} bàn đang mở</span>}</h2>
      {so > 0 && <NutAnHien mo={moBan} doi={() => setMoBan(!moBan)} ten="từng bàn" vung="vh-tung-ban-than" />}</div>
    {!so && <p className="vh-muted">Chưa có bàn nào đang mở.</p>}
    <div id="vh-tung-ban-than" hidden={!moBan} className="space-y-2">
      {so > 0 && <div className="vh-dang" role="group" aria-label="Dạng hiển thị từng bàn">{DANG.map(([k, chu, Hinh]) =>
        <button key={k} type="button" aria-pressed={dang === k} onClick={() => setDang(k)}><Hinh aria-hidden="true" />{chu}</button>)}</div>}
      {so > 0 && <div className="vh-loc" role="group" aria-label="Lọc theo trạng thái">{LOC.map((k) => {
        const n = dem(k), s = k === "tat-ca" ? null : ST[k];
        return <button key={k} type="button" aria-pressed={locHien === k} disabled={!n && k !== "tat-ca"} onClick={() => setLoc(k)}>
          <span className="n">{s && <span className={`g st-${k}`} aria-hidden="true">{s.hinh}</span>}{n}</span><span className="t">{s ? s.chu : "Đang mở"}</span></button>;
      })}</div>}
      {so > 0 && dang === "so-do" ? <>
        <ul className="table-map" aria-label={`Sơ đồ ${o.length} bàn`}>{o.map(({ b, m }) => {
          const st = m ? ST[m.tt] : ST_TRONG, ghep = m?.phien && m.phien.tables.length > 1;
          const ten = `${tenBanHien(b.label)}, ${st.chu}${ghep ? `, ghép ${m!.nhan}` : ""}`;
          const lop = `table-tile ${m ? `st-${m.tt}` : "st-trong"}${m && !khop(m.tt) ? " mo" : ""}`;
          const noi = <><strong>{soBan(b.label)}</strong><span><span aria-hidden="true">{st.hinh}</span> {st.chu}</span></>;
          return <li key={b.dining_table_id}>{m
            ? <button type="button" className={lop} aria-label={ten} onClick={() => toiThe(m.id)}>{noi}</button>
            : <div className={lop} aria-label={ten} role="img">{noi}</div>}</li>;
        })}</ul>
        <p className="vh-legend" aria-label="Chú giải">{[...THU_TU.map((k) => ST[k]), ST_TRONG].map((s) => <span key={s.chu} className="vh-badge">{s.hinh} {s.chu}</span>)}</p>
      </> : so > 0 && !ds.length ? <p className="vh-muted">Không có bàn ở trạng thái này.</p>
      : dang === "ds" ? <ul className="vh-ds" aria-label="Danh sách bàn">{ds.flatMap((m) => {
        const mo = moDs.includes(m.k), st = ST[m.tt];
        return [<li key={m.k} className="vh-ds-dong">
          <button type="button" className="vh-ds-mo" aria-expanded={mo} aria-controls={`vh-dsc-${m.k}`} aria-label={`${m.nhan}, ${st.chu}, ${tomTat(m, data.read_at, donCho)}`}
            onClick={() => setMoDs(mo ? moDs.filter((x) => x !== m.k) : [...moDs, m.k])}>{g(m.tt)}
            <span className="vh-ds-than"><b>{m.nhan}</b><small>{st.chu}{m.phien?.first_ordered_at && ` · gọi ${gioPhut(m.phien.first_ordered_at)}`}</small>
              <small>{tomTat(m, data.read_at, donCho)}</small></span></button>{nhanh(m)}</li>,
          <li key={`${m.k}-c`} id={`vh-dsc-${m.k}`} className="vh-ds-chi" hidden={!mo}>{mo && the(m)}</li>];
      })}</ul>
      : dang === "gon" ? THU_TU.filter((k) => ds.some((m) => m.tt === k)).map((k) => {
        const nhom = ds.filter((m) => m.tt === k);
        return <div key={k} className="vh-gon-nhom"><h3>{g(k)}{ST[k].chu} · {nhom.length}</h3>
          <ul aria-label={ST[k].chu}>{nhom.map((m) => <li key={m.k}>
            <button type="button" className="vh-gon-ten" aria-label={`Mở thẻ ${m.nhan}`} onClick={() => toiThe(m.id)}>{m.nhan}</button>
            <span className="vh-gon-so">{soGon(m)}</span>{nhanh(m)}</li>)}</ul></div>;
      })
      : ds.map(the)}
      {dang === "the" && ds.some((m) => m.tt === "ra") && <p className="vh-note">* nhiều nhân</p>}
    </div>
    {tt.bao && <p role="status" aria-label="Kết quả thu tiền">{tt.bao}</p>}
    {tt.ngan}
    {/* VH3-04 A4: phần Đem ra của ngăn Bắt đầu phục vụ mở ngăn Chọn số của bàn. */}
    {batDau && moChonSo && <NganBatDauPhucVu phien={batDau} dong={() => setBatDau(null)} demRa={({ phien: p }) => moChonSo(p)} />}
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
// VH-15: chip một dòng cho mỗi thứ trong cột — Trứng tách tái/chín, Khác ghi tên thứ (Giò) — để nhãn và số không vỡ dòng.
function NoiDung({ data, thu, chon, doi, moChonSo, duocGhi, laChu }: {
  data?: BangVanHanh; thu: ThuThem[]; chon: number[]; doi: (ids: number[]) => void; moChonSo?: (p: Phien) => void; duocGhi: boolean; laChu: boolean;
}) {
  // Đọc hàng chờ ở đây (gắn từ lần đầu) để khối Từng bàn dùng chung bản đọc, không kéo lại khi nó gắn sau.
  const hang = useHangChoChuQuan();
  const waiting = data?.sessions.filter((p) => p.service_group === "waiting") ?? [];
  const serving = data?.sessions.filter((p) => p.service_group === "serving").sort((a, b) => Math.min(...a.tables.map((t) => t.dining_table_id)) - Math.min(...b.tables.map((t) => t.dining_table_id))) ?? [];
  return <>
    {data && <><BepCanLam data={data} serving={serving} waiting={waiting} thu={thu} chon={chon} doi={doi} />
      <TungBan data={data} serving={serving} waiting={waiting} donCho={hang.data?.orders ?? []} duocGhi={duocGhi} laChu={laChu} moChonSo={moChonSo} /></>}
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
    <NoiDung data={data} thu={thu} chon={chon} doi={doi} moChonSo={moChonSo} duocGhi={duocGhi} laChu={!!phien.data?.ok && phien.data.data.is_owner} />
    {ketQua && <p role="status" aria-label="Kết quả đem ra">{ketQua}</p>}
    {chonSo && duocGhi && <NganChonSo phien={chonSo} dong={() => setChonSo(null)} bao={setKetQua} />}
  </div>;
}
