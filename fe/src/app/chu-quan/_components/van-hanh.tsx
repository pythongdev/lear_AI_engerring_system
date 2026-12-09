"use client";

import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardList, LayoutGrid } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DongMonDaGhi, tien } from "@/components/shared/dong-mon-da-ghi";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { usePhien } from "@/lib/auth/session";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";
import { loiRaBan } from "@/app/quay/san-xuat/du-lieu-ra-ban";
import { call, type ApiFailure, type ApiResult } from "@/lib/api/client";
import { BaoMatKetNoi, TinHieuProvider } from "@/lib/realtime/tin-hieu";
import { cotVanHanh, tenCot, type CotVanHanh, type ThuVanHanh } from "./cot-van-hanh";
import { useBangVanHanh, useHangChoChuQuan, loiVanHanh, type BangVanHanh } from "./du-lieu-van-hanh";
import { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell } from "@/components/ui/table";

type Phien = BangVanHanh["sessions"][number];
type CotHienThi = CotVanHanh | "Giò";
const cotTongThieu = ["Thịt", "Mộc nhĩ", "Trứng", "Chay", "Giò"] as const;
const nhanBan = (p: Phien) => p.tables.map((b) => b.label).join(" + ");
const gio = (s: string) => new Date(s).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour12: false });
const cong = (items: ThuVanHanh[], field: "ordered" | "served" | "missing") => items.reduce((n, i) => n + i[field], 0);
const thuCot = (items: ThuVanHanh[], cot: CotHienThi) => items.filter((i) => {
  const viTri = cotVanHanh(i);
  return cot === "Giò" ? viTri.cot === "Khác" && viTri.dong === "Giò" : viTri.cot === cot;
});
const tongTien = (ps: Phien[], field: "order_total_vnd" | "served_amount_vnd") => ps.reduce((n, p) => n + p[field], 0);
const khung = "vh-card space-y-1.5";

function VungBang({ ten, children }: { ten: string; children: ReactNode }) {
  return <div role="region" aria-label={ten} tabIndex={0} className="vh-table-scroll">{children}</div>;
}
function AnHien({ ten, children, chiTiet = false }: { ten: string; children: ReactNode; chiTiet?: boolean }) {
  const [mo, setMo] = useState(false);
  const id = useId();
  return <div className="space-y-1.5">
    <Button variant="outline" aria-label={`${mo ? "Ẩn" : chiTiet ? "Chi tiết" : "Hiện"} ${ten}`} aria-expanded={mo} aria-controls={id} onClick={() => setMo(!mo)}>
      {mo ? "Ẩn" : chiTiet ? "Chi tiết" : "Hiện"}
    </Button>
    <div id={id} hidden={!mo}>{children}</div>
  </div>;
}
function SoCot({ items, cot, field = "missing", them = [] }: { items: ThuVanHanh[]; cot: CotHienThi; field?: "ordered" | "served" | "missing"; them?: ThuVanHanh[] }) {
  const goc = thuCot(items, cot), phu = thuCot(them, cot);
  const cacDong = cot === "Trứng" || cot === "Khác"
    ? [...new Set([...goc, ...phu].map((i) => cotVanHanh(i).dong))] : [""];
  if (!cacDong.length) return <span className="khong">0</span>;
  return <>{cacDong.map((dong) => {
    const a = goc.filter((i) => cot === "Giò" || cotVanHanh(i).dong === dong), b = phu.filter((i) => cot === "Giò" || cotVanHanh(i).dong === dong);
    const nhieu = [...a, ...b].some((i) => i.extra_filling && i.missing > 0);
    const themSo = cong(b, field);
    return <div key={dong} className={nhieu ? "nhieu" : cong(a, field) === 0 && themSo === 0 ? "khong" : ""}>
      {cong(a, field)}{themSo > 0 && <span className="them">+{themSo}</span>}{dong && ` ${dong}`}{nhieu && "*"}
    </div>;
  })}</>;
}
function ChiTietBan({ phien, cot }: { phien: Phien; cot: readonly CotHienThi[] }) {
  return <div className="space-y-1.5 p-1.5">
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">{cot.map((c) => <div key={c} className="space-y-1 rounded border p-1.5">
      <h4 className="font-semibold">{c}</h4>
      {([['ordered', 'tổng'], ['served', 'đã ra'], ['missing', 'thiếu']] as const).map(([field, label]) => <div key={field}><span>{label}</span><SoCot items={phien.items} cot={c} field={field} /></div>)}
    </div>)}</div>
    <DongMonDaGhi lines={phien.lines} total={phien.lines_total_vnd} />
    <p>Tiền đơn: {tien(phien.order_total_vnd)}</p>
  </div>;
}
// T-316: Tổng thiếu theo bàn và Cộng thử ghép đơn — nhân viên đã thuộc món — chỉ số, tên ngắn, lựa chọn. Tên ngắn theo tên đã chụp, suy ra của Claude 2026-11-11, chờ chủ repo.
const tenNgan: Record<string, string> = { "Giò bán rời": "giò", "Canh bánh cuốn": "canh" };
const dongGon = (d: Phien["lines"][number]) =>
  [String(d.quantity), tenNgan[d.item_name] ?? d.item_name.toLowerCase(), d.options.map((o) => o.option_name.toLowerCase()).join(", ")]
    .filter(Boolean).join(" ");
function DongMonGon({ lines }: { lines: Phien["lines"] }) {
  return <div className="space-y-0.5">{lines.map((d, i) => <p key={i}>{dongGon(d)}</p>)}</div>;
}
type ChonDemRa = { phien: Phien; item: ThuVanHanh; ten: string };
function tenThu(item: ThuVanHanh) {
  const { cot, dong } = cotVanHanh(item);
  return (cot === "Khác" ? dong : cot === "Trứng" ? `Trứng ${dong}` : cot) + (item.extra_filling ? " nhiều" : "");
}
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
  return <Dialog open onOpenChange={(open) => { if (!open && !chot.current) dong(); }}>
    <DialogContent showCloseButton={false} className="trang-van-hanh vh-dialog max-h-[90vh] overflow-y-auto">
      <DialogTitle>{so === null ? `${nhanBan(phien)} · ${ten}: đã đem ra mấy?` : "Xác nhận đem ra"}</DialogTitle>
      <DialogDescription className="vh-muted">{so === null ? "Chọn số cái đã đem ra; chọn 0 để đóng." :
        `Quán đã đem ra ${so} cái ${ten} cho ${nhanBan(phien)}. Còn thiếu sẽ từ ${item.missing} xuống ${item.missing - so}.`}</DialogDescription>
      {so === null ? <>
        {loiDoc ? <><p role="alert">Chưa đọc được số đã làm.</p><Button onClick={dong}>Đóng</Button></> : bang ? <>
          <div className="flex flex-wrap gap-2">{Array.from({ length: bang.max + 1 }, (_, n) => <Button key={n} variant="outline" onClick={() => n === 0 ? dong() : setSo(n)}>{n}</Button>)}</div>
          {bang.max < item.missing && <p>Còn {item.missing - bang.max} cái chưa làm xong.</p>}
        </> : <p role="status">Đang đọc số đã làm…</p>}
      </> : <>
        {loi && <p role="alert">{loi}</p>}
        <div className="flex gap-2"><Button variant="outline" disabled={ban} onClick={dong}>Huỷ</Button><Button className="vh-primary" disabled={ban} onClick={() => void gui()}>Xác nhận</Button></div>
      </>}
    </DialogContent>
  </Dialog>;
}
function HangThieu({ phien, cot, them, demRa }: { phien: Phien; cot: readonly CotHienThi[]; them: boolean; demRa?: (chon: ChonDemRa) => void }) {
  const [mo, setMo] = useState(false);
  const [chiTiet, setChiTiet] = useState(false);
  const id = useId();
  const nhanChuyen = chiTiet ? "Xem đơn đã đặt" : "Chi tiết đem ra";
  return <>
    <TableRow className={them ? "dong-ghep" : ""}>
      <TableHead scope="row">
        <Button className="chon-ban" variant="ghost" aria-expanded={mo} aria-controls={id} onClick={() => setMo(!mo)}>{nhanBan(phien)}</Button>
        <div><Button variant="outline" size="icon" aria-label={`${nhanChuyen} ${nhanBan(phien)}`} aria-pressed={chiTiet} title={nhanChuyen} onClick={() => setChiTiet(!chiTiet)}>{chiTiet ? <ClipboardList aria-hidden="true" /> : <LayoutGrid aria-hidden="true" />}</Button></div>
      </TableHead>
      {chiTiet ? cot.map((c) => <TableCell key={c}>{them ? <SoCot items={phien.items} cot={c} /> : (() => {
        const items = thuCot(phien.items, c).filter((i) => i.missing > 0);
        return items.length ? items.map((item, index) => {
          const dong = c === "Giò" ? "" : cotVanHanh(item).dong;
          const chu = `${item.missing}${dong ? ` ${dong}` : ""}${item.extra_filling ? "*" : ""}`;
          return <div key={index} className={item.extra_filling ? "nhieu" : ""}>
            {demRa && phien.tables.length === 1 ? <Button className="o-so" variant="ghost" aria-label={`Đem ra ${nhanBan(phien)} · ${tenThu(item)}`} onClick={() => demRa({ phien, item, ten: tenThu(item) })}>{chu}</Button> : chu}
          </div>;
        }) : <span className="khong">0</span>;
      })()}</TableCell>) : <TableCell colSpan={cot.length}><DongMonGon lines={phien.lines} /></TableCell>}
      <TableCell className="tien">{tien(phien.served_amount_vnd)}</TableCell>
    </TableRow>
    {mo && <TableRow id={id}><TableCell colSpan={cot.length + 2}><ChiTietBan phien={phien} cot={cot} /></TableCell></TableRow>}
  </>;
}
function BangThieuTheoBan({ serving, chon, cot, demRa }: { serving: Phien[]; chon: Phien[]; cot: readonly CotHienThi[]; demRa?: (chon: ChonDemRa) => void }) {
  return <section aria-label="Tổng thiếu theo bàn" className={khung}>
    <h2 className="text-xl font-semibold">Tổng thiếu theo bàn</h2>
    <VungBang ten="Bảng tổng thiếu"><Table className="bang-tong-thieu w-full text-left">
      <TableHeader><TableRow><TableHead scope="col">Bàn</TableHead>{cot.map((c) => <TableHead scope="col" key={c}>{c}</TableHead>)}<TableHead scope="col">Tiền bánh đã ra</TableHead></TableRow></TableHeader>
      <TableBody>{!serving.length && <TableRow><TableCell colSpan={cot.length + 2}>Chưa bàn nào đang phục vụ.</TableCell></TableRow>}
        {serving.map((p) => <HangThieu key={p.table_session_id} phien={p} cot={cot} them={false} demRa={demRa} />)}
        {chon.map((p) => <HangThieu key={p.table_session_id} phien={p} cot={cot} them />)}
      </TableBody>
      <TableFooter className="border-t font-semibold"><TableRow><TableHead scope="row">Tổng</TableHead>{cot.map((c) => <TableCell key={c}><SoCot items={serving.flatMap((p) => p.items)} them={chon.flatMap((p) => p.items)} cot={c} /></TableCell>)}
        <TableCell className="tien">{tien(tongTien(serving, "served_amount_vnd"))}{tongTien(chon, "served_amount_vnd") > 0 && <span className="them">+{tien(tongTien(chon, "served_amount_vnd"))}</span>}</TableCell>
      </TableRow></TableFooter>
    </Table></VungBang><p className="text-sm">* nhiều nhân</p>
    <p>{demRa ? "Bấm biểu tượng ô lưới ở một bàn rồi bấm vào ô số để báo đã đem ra." : "Chỉ chủ quán hoặc người đang đứng quầy ghi được đem ra. Các ô này chỉ để xem."}</p>
    {demRa && serving.filter((p) => p.tables.length > 1).map((p) => <p key={p.table_session_id}>{nhanBan(p)}: bàn ghép, ghi đem ra ở màn Sản xuất của quầy.</p>)}
  </section>;
}
function CongThuGhepDon({ waiting, chon, doi, bang }: { waiting?: Phien[]; chon: number[]; doi: (ids: number[]) => void; bang?: BangVanHanh }) {
  const hang = useHangChoChuQuan();
  const api = useApi();
  const qc = useQueryClient();
  const chot = useRef(false);
  const [dangGhi, setDangGhi] = useState(false);
  const [tuChoi, setTuChoi] = useState<number | null>(null);
  const [bao, setBao] = useState("");
  const tenBan = (id: number | null) => bang?.sessions.flatMap((p) => p.tables).find((b) => b.dining_table_id === id)?.label ?? (id == null ? "" : `#${id}`);
  async function gui(loai: "duyet" | "tu-choi" | "mo-lai", id?: number) {
    if (chot.current) return;
    chot.current = true; setDangGhi(true); setBao("");
    try {
      const r = loai === "mo-lai" ? await call(api.POST("/shop-blind/reopening"))
        : loai === "duyet" ? await call(api.POST("/orders/{sales_order_id}/approval", { params: { path: { sales_order_id: id! } } }))
          : await call(api.POST("/orders/{sales_order_id}/rejection", { params: { path: { sales_order_id: id! } } }));
      if (r.ok) {
        setTuChoi(null);
        setBao(loai === "mo-lai" ? "Đã mở lại nhận đơn." : `Đã ${loai === "duyet" ? "duyệt" : "từ chối"} đơn ${id}.`);
      } else setBao(loiVanHanh(r.failure));
      await qc.invalidateQueries();
    } finally { chot.current = false; setDangGhi(false); }
  }
  return <section aria-label="Cộng thử ghép đơn" className={khung}>
    <h2 className="text-xl font-semibold">Cộng thử ghép đơn</h2>
    {bao && <p role="status">{bao}</p>}
    {hang.isPending && <p role="status">Đang đọc đơn chờ…</p>}
    {hang.isError && <p role="alert">Chưa đọc được đơn chờ. {loiVanHanh(hang.error as unknown as ApiFailure)} <Button variant="outline" onClick={() => void hang.refetch()}>Đọc lại đơn chờ</Button></p>}
    {hang.data?.paused_since && <p role="alert">Quán đang tạm dừng nhận đơn từ {gio(hang.data.paused_since)}.</p>}
    {hang.data?.blind_since && <div role="alert" className="space-y-2"><p>Quán đang không thấy đơn từ {gio(hang.data.blind_since)}. Cần người bấm mở lại trước khi khách đặt món.</p><Button disabled={dangGhi} onClick={() => void gui("mo-lai")}>Mở lại nhận đơn</Button></div>}
    {hang.data?.orders.length === 0 && waiting?.length === 0 && <p>Không có đơn chờ xác nhận hoặc bàn sắp phục vụ.</p>}
    <div className="grid gap-2 sm:grid-cols-2">{hang.data?.orders.map((don) => <article key={`don-${don.sales_order_id}`} aria-label={`Đơn ${don.sales_order_id}`} className="rounded-lg border border-[var(--vh-line)] p-3">
      <h3 className="font-semibold">Đơn {don.sales_order_id} · {don.channel_code === "qr_table" ? `Bàn ${tenBan(don.dining_table_id)}` : don.channel_code === "delivery" ? "Giao tận nơi" : "Khách đến lấy"}</h3>
      <p>Nhận lúc {gio(don.created_at)}</p>
      {don.customer_phone && <p>Số liên hệ: {don.customer_phone}</p>}
      <DongMonDaGhi lines={don.lines} total={don.total_vnd} />
      <div className="flex gap-2"><Button disabled={dangGhi} onClick={() => void gui("duyet", don.sales_order_id)}>Duyệt đơn {don.sales_order_id}</Button><Button variant="outline" disabled={dangGhi} onClick={() => setTuChoi(don.sales_order_id)}>Từ chối đơn {don.sales_order_id}</Button></div>
    </article>)}{waiting?.map((p) => <div key={`ban-${p.table_session_id}`} className="choice space-y-1">
      <label className="flex items-center gap-2"><Checkbox className="vh-checkbox" checked={chon.includes(p.table_session_id)} onCheckedChange={(checked) => doi(checked ? [...chon, p.table_session_id] : chon.filter((id) => id !== p.table_session_id))} />{nhanBan(p)} · {tien(p.order_total_vnd)}</label>
      <DongMonGon lines={p.lines} />
    </div>)}</div>
    {waiting && <><p role="status">Đã chọn {chon.length} bàn.</p><Button variant="outline" onClick={() => doi([])}>Bỏ chọn hết</Button></>}
    <Dialog open={tuChoi !== null} onOpenChange={(open) => { if (!open && !dangGhi) setTuChoi(null); }}><DialogContent className="trang-van-hanh vh-dialog" showCloseButton={false}>
      <DialogTitle>Từ chối đơn {tuChoi}</DialogTitle><DialogDescription>Đơn chưa xác nhận sẽ bị huỷ. Bạn có muốn tiếp tục?</DialogDescription>
      <div className="flex gap-2"><Button disabled={dangGhi} onClick={() => void gui("tu-choi", tuChoi!)}>Xác nhận từ chối</Button><Button variant="outline" disabled={dangGhi} onClick={() => setTuChoi(null)}>Giữ đơn</Button></div>
    </DialogContent></Dialog>
  </section>;
}
function KhoiBanDangPhucVu({ serving, cot }: { serving: Phien[]; cot: readonly CotVanHanh[] }) {
  const hang = (ps: Phien[], nhan: string) => {
    const items = ps.flatMap((p) => p.items);
    return <TableRow><TableHead scope="row">{nhan}</TableHead>
      {([['ordered', 'Đặt'], ['served', 'Đã ra'], ['missing', 'Còn thiếu']] as const).map(([field, label]) => <TableCell data-label={label} key={field}>{cong(items, field)}</TableCell>)}
      {cot.map((c) => <TableCell data-label={`${c} đặt / đã ra`} key={c}><div className="flex justify-end gap-1"><SoCot items={items} cot={c} field="ordered" /><span> / </span><SoCot items={items} cot={c} field="served" /></div></TableCell>)}
      <TableCell data-label="Tiền đơn">{tien(tongTien(ps, "order_total_vnd"))}</TableCell><TableCell data-label="Tiền bánh đã ra">{tien(tongTien(ps, "served_amount_vnd"))}</TableCell>
    </TableRow>;
  };
  return <section aria-label="Bàn đang phục vụ" className={khung}>
    <h2 className="text-xl font-semibold">Bàn đang phục vụ</h2><p><span className="number">{serving.length}</span> bàn đang phục vụ</p>
    {serving.map((p) => <div key={p.table_session_id}><h3 className="font-semibold">{nhanBan(p)}</h3><AnHien ten={nhanBan(p)}><ChiTietBan phien={p} cot={cot} /></AnHien></div>)}
    <AnHien ten="bàn đang phục vụ" chiTiet><VungBang ten="Bảng đầy đủ"><Table className="bang-day-du w-full text-left">
      <TableHeader><TableRow>{["Bàn", "Đặt", "Đã ra", "Còn thiếu", ...cot.map((c) => `${c} đặt / đã ra`), "Tiền đơn", "Tiền bánh đã ra"].map((c) => <TableHead scope="col" key={c}>{c}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{serving.map((p) => <Fragment key={p.table_session_id}>{hang([p], nhanBan(p))}</Fragment>)}</TableBody>
      <TableFooter>{hang(serving, `Tổng ${serving.length} bàn`)}</TableFooter>
    </Table></VungBang></AnHien>
  </section>;
}
function SoDoBan({ data }: { data: BangVanHanh }) {
  const trangThai = { serving: ["Đang phục vụ", "serving"], waiting: ["Sắp phục vụ", "waiting"], no_order: ["Đã mở, chưa gọi", "vacant"], empty: ["Còn trống", "vacant"] } as const;
  const ban = [...data.sessions.flatMap((p) => p.tables.map((b) => ({ ...b, nhom: p.service_group }))), ...data.empty_tables.map((b) => ({ ...b, nhom: "empty" as const }))].sort((a, b) => a.dining_table_id - b.dining_table_id);
  return <section aria-label="Sơ đồ bàn" className={khung}><h2 className="text-xl font-semibold">Sơ đồ bàn</h2><AnHien ten="sơ đồ bàn">
    <ul aria-label="Các bàn" className="table-map">{ban.map((b) => <li key={b.dining_table_id} className={`table-tile ${trangThai[b.nhom][1]}`}><strong>{b.label}</strong><p>{trangThai[b.nhom][0]}</p></li>)}</ul>
  </AnHien></section>;
}
function LichSuDemRa({ history }: { history: BangVanHanh["serve_history"] }) {
  // Mỗi mốc thời gian khác nhau của cùng mã bàn là một lần, tính từ cũ nhất.
  const moc = new Map<number, number[]>();
  for (const h of history) {
    const ds = moc.get(h.dining_table_id) ?? [];
    const t = Date.parse(h.served_at);
    if (!ds.includes(t)) ds.push(t);
    moc.set(h.dining_table_id, ds);
  }
  for (const ds of moc.values()) ds.sort((a, b) => a - b);
  const lan = (h: typeof history[number]) => moc.get(h.dining_table_id)!.indexOf(Date.parse(h.served_at)) + 1;
  return <section aria-label="Lịch sử phục vụ" className={khung}><h2 className="text-xl font-semibold">Lịch sử phục vụ</h2>
    {!history.length && <p>Chưa có lần đem ra nào hôm nay.</p>}
    <h3 className="font-semibold">Lịch sử đem ra</h3><AnHien ten="lịch sử đem ra"><VungBang ten="Bảng lịch sử đem ra"><Table className="w-full text-left">
      <TableHeader><TableRow>{["Giờ", "Bàn", "Món", "Số cái", "Người", "Lần thứ (của bàn)"].map((c) => <TableHead scope="col" key={c}>{c}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{history.map((h, i) => <TableRow key={i}><TableCell>{gio(h.served_at)}</TableCell><TableCell>{h.table_label}</TableCell><TableCell>{h.component_name}</TableCell><TableCell>{h.quantity}</TableCell><TableCell>{h.person_name}</TableCell><TableCell>{lan(h)}</TableCell></TableRow>)}</TableBody>
    </Table></VungBang></AnHien>
    <h3 className="font-semibold">Lịch sử theo bàn</h3><AnHien ten="lịch sử theo bàn"><div className="lich-su-ban">{[...new Set(history.map((h) => h.table_label))].map((ban) => <div key={ban}><h4 className="font-semibold">{ban}</h4><ul>{history.filter((h) => h.table_label === ban).map((h, i) => <li key={i}>Lần {lan(h)} · {gio(h.served_at)} · {h.component_name} · {h.quantity} cái · {h.person_name}</li>)}</ul></div>)}</div></AnHien>
  </section>;
}
function NoiDung({ data, demRa }: { data?: BangVanHanh; demRa?: (chon: ChonDemRa) => void }) {
  const [chon, doi] = useState<number[]>([]);
  const [banTruoc, doiBanTruoc] = useState(data);
  const waiting = data?.sessions.filter((p) => p.service_group === "waiting") ?? [];
  // Điều chỉnh cùng render khi bản đọc đổi để lựa chọn cũ không sống lại ở lần đọc sau.
  if (data !== banTruoc) {
    doiBanTruoc(data);
    doi(chon.filter((id) => waiting.some((p) => p.table_session_id === id)));
  }
  const serving = data?.sessions.filter((p) => p.service_group === "serving").sort((a, b) => Math.min(...a.tables.map((t) => t.dining_table_id)) - Math.min(...b.tables.map((t) => t.dining_table_id))) ?? [];
  const cot = tenCot.filter((c) => c !== "Khác" || data?.sessions.some((p) => p.items.some((i) => cotVanHanh(i).cot === "Khác")));
  return <>
    {/* T-318 bỏ cột Khác (2026-11-11), T-326 thay cột Canh bằng cột Giò (2026-11-12) — chủ repo; Bàn đang phục vụ giữ tenCot. */}
    {data && <BangThieuTheoBan serving={serving} chon={waiting.filter((p) => chon.includes(p.table_session_id))} cot={cotTongThieu} demRa={demRa} />}
    <CongThuGhepDon waiting={data ? waiting : undefined} chon={chon} doi={doi} bang={data} />
    {data && <><KhoiBanDangPhucVu serving={serving} cot={cot} /><SoDoBan data={data} /><LichSuDemRa history={data.serve_history} /></>}
  </>;
}
export function TrangVanHanh() {
  return <TinHieuProvider duong="/counter/events">
    <BaoMatKetNoi />
    <NoiDungTrangVanHanh />
  </TinHieuProvider>;
}

function NoiDungTrangVanHanh() {
  const query = useBangVanHanh();
  const phien = usePhien();
  const duocGhi = !phien.isError && !!phien.data?.ok && (phien.data.data.is_owner || phien.data.data.counter_duty_id != null);
  const [chonDemRa, setChonDemRa] = useState<ChonDemRa | null>(null);
  const [ketQua, setKetQua] = useState("");
  // Lề âm bù khoảng đệm p-6 của khung chung dùng cho cả quầy và trạm; không lề âm trên vì thanh điều hướng nằm ngay trên.
  return <div className="trang-van-hanh -mx-3 -mb-3 sm:-mx-2 sm:-mb-2 min-w-0 max-w-7xl space-y-1.5">
    <header className="space-y-0.5"><h1 className="text-2xl font-semibold">Vận hành</h1>{query.data && <p>Ngày bán: {query.data.sale_date} · Giờ đọc: <time dateTime={query.data.read_at}>{gio(query.data.read_at)}</time></p>}</header>
    <Button variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}>Đọc lại</Button>
    {query.isPending && <p role="status">{query.fetchStatus === "paused" ? "Đang chờ kết nối." : "Đang đọc tình hình bàn…"}</p>}
    {query.isError && <Alert className="vh-alert" role="alert"><AlertDescription>Chưa đọc được tình hình bàn. {loiVanHanh(query.error as unknown as ApiFailure)}{query.data && ` Đang hiện bản đọc trước, lúc ${gio(query.data.read_at)}.`}</AlertDescription></Alert>}
    {query.data && query.isFetching && <p role="status">Đang đọc lại tình hình bàn…</p>}
    <NoiDung data={query.data} demRa={duocGhi ? (chon) => { setKetQua(""); setChonDemRa(chon); } : undefined} />
    {ketQua && <p role="status" aria-label="Kết quả đem ra">{ketQua}</p>}
    {chonDemRa && duocGhi && <HopDemRa chon={chonDemRa} dong={() => setChonDemRa(null)} bao={setKetQua} docLai={() => { void query.refetch(); }} />}
    <style>{`
      /* DialogContent is portalled, so it also carries the page token scope. */
      .trang-van-hanh {
        --vh-bg:#FFFFFF; --vh-card:#F3F4F6; --vh-line:#E5E7EB;
        --vh-muted:#6B7280; --vh-accent:var(--brand); --vh-field:#E5E7EB;
        --vh-text:#111827; --vh-on-accent:#fff;
        --vh-serving-bg:#E8F1EC; --vh-serving-ink:#24543A;
        --vh-warning-bg:#F5EED6; --vh-warning-ink:#66551D;
        --vh-vacant-bg:var(--vh-bg); --vh-vacant-ink:var(--vh-muted);
        background:var(--vh-bg); color:var(--vh-text); font-size:12px; line-height:1.45;
      }
      .dark .trang-van-hanh {
        --vh-bg:#000000; --vh-card:#1F2937; --vh-line:#2D3748;
        --vh-muted:#9CA3AF; --vh-accent:var(--brand); --vh-field:#374151;
        --vh-text:#F9FAFB; --vh-serving-bg:#18352A; --vh-serving-ink:#B7D9C5;
        --vh-warning-bg:#38321E; --vh-warning-ink:#E2D398;
      }
      .trang-van-hanh .vh-card {
        min-width:0; background:var(--vh-card); border:1px solid var(--vh-line);
        border-radius:10px; padding:8px;
      }
      .trang-van-hanh h1 { font-size:20px; font-weight:600; text-transform:uppercase; }
      .trang-van-hanh h2, .trang-van-hanh h3 { font-size:14px; font-weight:500; }
      .trang-van-hanh header p, .trang-van-hanh .vh-muted,
      .trang-van-hanh .vh-card > p { color:var(--vh-muted); }
      .trang-van-hanh button {
        border:1px solid var(--vh-line); border-radius:7px; background:transparent;
        color:inherit; font:inherit; padding:6px 10px; box-shadow:none;
      }
      .trang-van-hanh button:hover { filter:brightness(1.15); }
      .trang-van-hanh :focus-visible { outline:2px solid var(--vh-accent); outline-offset:3px; box-shadow:none; }
      .trang-van-hanh .vh-primary, .trang-van-hanh .vh-checkbox[data-state="checked"] {
        background:var(--vh-accent); border-color:var(--vh-accent); color:var(--vh-on-accent);
      }
      .trang-van-hanh .vh-checkbox { width:18px; height:18px; padding:0; border-radius:4px; flex-shrink:0; }
      .trang-van-hanh .vh-table-scroll {
        min-width:0; max-width:100%; overflow-x:auto; border:1px solid var(--vh-line); border-radius:8px;
      }
      .trang-van-hanh .vh-table-scroll:has(.bang-tong-thieu) { border:0; border-radius:0; }
      .trang-van-hanh table { border-collapse:collapse; font-size:12px; margin:0; }
      .trang-van-hanh th { color:var(--vh-muted); font-weight:400; }
      .trang-van-hanh :where(tr:hover, tr:has([aria-expanded="true"])) { background:none; }
      .trang-van-hanh th, .trang-van-hanh td { height:auto; white-space:normal; padding:6px; border-bottom:1px solid var(--vh-line); vertical-align:top; }
      .trang-van-hanh td { font-variant-numeric:tabular-nums; }
      .trang-van-hanh tfoot { background:var(--vh-field); font-weight:700; }
      .trang-van-hanh tfoot th { font-weight:700; }
      .trang-van-hanh .bang-tong-thieu td { text-align:center; white-space:nowrap; font-size:16px; }
      .trang-van-hanh .khong { color:var(--vh-muted); }
      .trang-van-hanh .nhieu { background:var(--vh-warning-bg); color:var(--vh-warning-ink); border-radius:4px; padding:0 4px; }
      .trang-van-hanh .dong-ghep { background:var(--vh-field); color:var(--vh-text); }
      .trang-van-hanh .them { color:var(--vh-text); font-weight:700; }
      .trang-van-hanh .tien { color:var(--vh-accent); font-weight:700; }
      .trang-van-hanh .chon-ban {
        min-height:44px; padding:0 4px; border:0; color:var(--vh-text);
        font-weight:700; text-decoration:underline; text-underline-offset:3px;
      }
      .trang-van-hanh .chon-ban[aria-expanded="true"] { color:var(--vh-accent); background:var(--vh-field); text-decoration:none; }
      .trang-van-hanh .o-so, .trang-van-hanh.vh-dialog button { min-height:36px; min-width:44px; }
      .trang-van-hanh .choice { padding:8px; border:1px solid var(--vh-line); border-radius:10px; }
      .trang-van-hanh .choice label { cursor:pointer; font-weight:600; }
      .trang-van-hanh .choice:has([role="checkbox"][data-state="checked"]) { background:var(--vh-field); border-color:var(--vh-accent); }
      .trang-van-hanh .number { display:inline-block; font-size:28px; font-weight:600; line-height:1.2; margin:0; color:var(--vh-text); }
      .trang-van-hanh .table-map { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:6px; margin-top:4px; }
      .trang-van-hanh .table-tile { border:1px solid var(--vh-line); border-radius:10px; padding:6px 4px; text-align:center; overflow-wrap:anywhere; }
      .trang-van-hanh .serving { background:var(--vh-serving-bg); color:var(--vh-serving-ink); }
      .trang-van-hanh .waiting { background:var(--vh-warning-bg); color:var(--vh-warning-ink); }
      .trang-van-hanh .vacant { background:var(--vh-vacant-bg); color:var(--vh-vacant-ink); }
      .trang-van-hanh .lich-su-ban { display:grid; gap:4px; }
      .trang-van-hanh .lich-su-ban > div { border:1px solid var(--vh-line); border-radius:10px; background:var(--vh-card); padding:6px 8px; }
      .trang-van-hanh .lich-su-ban h4 { margin-bottom:4px; }
      .trang-van-hanh .lich-su-ban li { padding:4px 0; border-top:1px solid var(--vh-line); font-size:14px; }
      .trang-van-hanh .border { border-color:var(--vh-line); }
      .trang-van-hanh .vh-alert, .trang-van-hanh.vh-dialog { background:var(--vh-card); color:var(--vh-text); border:1px solid var(--vh-line); box-shadow:none; }
      .trang-van-hanh.vh-dialog { border-radius:12px; }
      @media (max-width: 640px) {
        .trang-van-hanh .table-map { grid-template-columns:repeat(3,minmax(0,1fr)); }
        .trang-van-hanh .bang-day-du, .trang-van-hanh .bang-day-du tbody, .trang-van-hanh .bang-day-du tfoot { display:block; width:100%; }
        .trang-van-hanh .bang-day-du thead { display:none; }
        .trang-van-hanh .bang-day-du tr { display:block; border-bottom:1px solid var(--vh-line); padding:6px; }
        .trang-van-hanh .bang-day-du th { display:block; text-align:left; }
        .trang-van-hanh .bang-day-du td { display:flex; justify-content:space-between; gap:8px; }
        .trang-van-hanh .bang-day-du td::before { content:attr(data-label); font-weight:400; color:var(--vh-muted); }
      }
    `}</style>
  </div>;
}
