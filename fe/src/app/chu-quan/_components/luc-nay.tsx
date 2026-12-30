"use client";
// TQ3-01, chia lại ở HNG-05 (ADR-184): phần *Bàn đang ăn* của khối *Bán hàng* — bao nhiêu bàn đang ăn, bàn nào đợi lâu, bếp còn nợ gì, đơn hẹn
// giờ; và ngăn *Món cần làm và từng bàn*. Bàn và món đọc GET /service-board, phần giao hàng đọc GET /owner-overview, đơn hẹn giờ đọc
// GET /counter/queue, bàn đợi lâu là đúng danh sách N7 backend trả. Màn chỉ đếm cái và bàn (không tiền); nguồn lỗi thì nói chưa đọc được, không thành 0.

import Link from "next/link";
import { useState } from "react";

import { NganDay } from "@/components/shared/ngan-day";
import { BoChonLocCham } from "@/components/shared/bo-chon-loc-cham";
import type { components } from "@/lib/api/schema";
import { SHOP_DELIVERY_HOURS } from "@/lib/seo";

import { chiaBoQuen, moTuTruoc } from "./buoc-ban";
import { cotVanHanh, tenCot, type ThuVanHanh } from "./cot-van-hanh";
import { cauChuaCong } from "./dem-ban";
import { useNgayBan } from "./an-hien";
import { phaTu } from "./du-lieu-hom-nay";
import { useTongQuan, type TongQuan } from "./du-lieu-tong-quan";
import { useBangVanHanh, useHangCho, type BangVanHanh, type HangChoChuQuan } from "./du-lieu-van-hanh";
import { cauMoBan, ngayThang } from "./gio-cho";
import { cauDeXuatNgay, useDeXuatNgay } from "./hieu-qua-ngay";
import { DongMoNgan, DongSo, gioPhut, KhoiNgay, leTrong, LoiNguon, ngayDu, NhanKhoi, NutMoNgan, TheKhoi } from "./khoi-ngay";
import { theSatMep } from "./khung-trang";
import { nhanBan, soBan, tenBanHien } from "./nhan-ban";

type Phien = BangVanHanh["sessions"][number];
type Phan = components["schemas"]["OverviewPortion"];

// ---- Đếm trên số backend trả ----
type Nhom = "banh" | "trung" | "gio" | "khac";
/** Nhóm và tên đọc được của một thứ, xếp loại bằng đúng `cotVanHanh`. Bánh có nhân lạ (nhân mới, nhân đổi tên — SMN-18) vẫn là bánh; thứ lạ khác vào *khac* với tên đã chụp. */
export function loaiThu(thu: ThuVanHanh): { nhom: Nhom; ten: string; thuTu: number } {
  const { cot, dong } = cotVanHanh(thu);
  const thuTu = tenCot.indexOf(cot);
  const nhieu = thu.extra_filling ? " nhiều nhân" : "";
  switch (cot) {
    case "Thịt": case "Mộc nhĩ": case "Chay": return { nhom: "banh", ten: `Bánh ${cot.toLowerCase()}${nhieu}`, thuTu };
    case "Trứng": return { nhom: "trung", ten: `Trứng ${dong}${nhieu}`, thuTu };
    case "Canh": return { nhom: "khac", ten: "Canh", thuTu };
    default: return { nhom: thu.component_name === "Bánh cuốn" ? "banh" : dong === "Giò" ? "gio" : "khac", ten: `${dong.charAt(0).toUpperCase()}${dong.slice(1)}${nhieu}`, thuTu };
  }
}
export function demThieu(phien: Phien[]): Record<Nhom, number> {
  const ra = { banh: 0, trung: 0, gio: 0, khac: 0 };
  for (const p of phien) for (const t of p.items) ra[loaiThu(t).nhom] += t.missing;
  return ra;
}
type TrangThaiBan = "thieu" | "du" | "chua-goi" | "trong";
const tenTrangThai: Record<TrangThaiBan, string> = { thieu: "còn thiếu món", du: "đã ra đủ", "chua-goi": "chưa gọi món", trong: "trống" };
const mauBan: Record<TrangThaiBan, string> = {
  thieu: "bg-brand font-bold text-brand-foreground", du: "bg-brand/30 font-semibold text-foreground",
  "chua-goi": "bg-card font-semibold text-foreground ring-1 ring-inset ring-brand", trong: "bg-card text-muted-foreground",
};
const trangThaiPhien = (p: Phien): TrangThaiBan => p.items.some((t) => t.missing > 0) ? "thieu" : p.items.length > 0 ? "du" : "chua-goi";
/** Mọi bàn của quán theo mã bàn: bàn ghép là nhiều ô cùng trạng thái. */
export function soDoBan(b: BangVanHanh) {
  return [
    ...b.sessions.flatMap((p) => p.tables.map((t) => ({ ...t, trangThai: trangThaiPhien(p) }))),
    ...b.empty_tables.map((t) => ({ ...t, trangThai: "trong" as const })),
  ].sort((x, y) => x.dining_table_id - y.dining_table_id);
}
/** Món cần làm: mỗi loại một dòng, kèm bàn nào thiếu mấy; thứ tự cột của trang Vận hành. */
export function monCanLam(phien: Phien[]) {
  const theoTen = new Map<string, { ten: string; thuTu: number; so: number; ban: Map<string, number> }>();
  for (const p of phien) for (const t of p.items) {
    if (t.missing <= 0) continue;
    const { ten, thuTu } = loaiThu(t);
    const dong = theoTen.get(ten) ?? { ten, thuTu, so: 0, ban: new Map<string, number>() };
    dong.so += t.missing;
    dong.ban.set(nhanBan(p), (dong.ban.get(nhanBan(p)) ?? 0) + t.missing);
    theoTen.set(ten, dong);
  }
  return [...theoTen.values()].sort((a, b) => a.thuTu - b.thuTu);
}
/** Từng bàn, chờ lâu nhất trước; phiên chưa gọi món đứng cuối. */
export function tungBan(phien: Phien[]) {
  return [...phien].sort((a, b) => (a.first_ordered_at === null ? 1 : 0) - (b.first_ordered_at === null ? 1 : 0)
    || Date.parse(a.first_ordered_at ?? "") - Date.parse(b.first_ordered_at ?? "") || a.table_session_id - b.table_session_id);
}
const phutTruoc = (doc: string, moc: string) => Math.max(0, Math.floor((Date.parse(doc) - Date.parse(moc)) / 60_000));
function thieuCua(p: Phien) {
  const gom = new Map<string, number>();
  for (const t of p.items) if (t.missing > 0) gom.set(loaiThu(t).ten, (gom.get(loaiThu(t).ten) ?? 0) + t.missing);
  return [...gom].map(([ten, so]) => `${so} ${ten.toLowerCase()}`).join(", ");
}

// ---- Ngăn *Món cần làm và từng bàn* ----
export type TabBan = "mon" | "ban" | "hen";
const cacTab = [{ ma: "mon", ten: "Món cần làm" }, { ma: "ban", ten: "Từng bàn" }, { ma: "hen", ten: "Đơn hẹn giờ" }];
const tenKenhDon = { delivery: "Web giao hàng", pickup: "Web đến lấy", phone_preorder: "Đặt trước qua điện thoại" } as const;
const danhSach = "divide-y";
const tieuDeNho = "pt-3 text-base font-semibold";

function DanhSachPhan({ ten, rows, trong }: { ten: string; rows: Phan[]; trong: string }) {
  return <>
    <h3 className={tieuDeNho}>{ten}</h3>
    {rows.length === 0 ? <p className="text-sm text-muted-foreground">{trong}</p>
      : <ul aria-label={ten} className={danhSach}>{rows.map((r, i) => <DongSo key={i} ten={r.component_name} so={r.quantity} />)}</ul>}
  </>;
}

/** VDB-04 A3: món chưa ra của bàn bỏ quên không cộng vào số bếp phải làm, nói riêng một dòng như trang Vận hành. */
function ChuaCong({ cu }: { cu: ReturnType<typeof chiaBoQuen>["cu"] }) {
  return cu.map((x) => { const c = cauChuaCong(x); return c && <p key={x.phien.table_session_id} className="text-sm">{c}.</p>; });
}
function TabMon({ bang, tongQuan }: { bang?: BangVanHanh; tongQuan?: TongQuan }) {
  const { nay, cu } = bang ? chiaBoQuen(bang) : { nay: [], cu: [] };
  const mon = monCanLam(nay);
  return <>
    {!bang ? <p role="alert">Chưa đọc được tình hình bàn.</p>
      : mon.length === 0 ? <p>Bếp không còn món nào phải làm cho khách tại bàn.</p>
        : <ul aria-label="Món cần làm" className={danhSach}>{mon.map((m) => <DongSo key={m.ten} ten={m.ten}
          phu={[...m.ban].map(([b, so]) => `${b}: ${so}`).join(", ")} so={<b>{m.so}</b>} />)}</ul>}
    <ChuaCong cu={cu} />
    {!tongQuan ? <p role="alert">Chưa đọc được phần đã ra tại quán.</p> : <>
      {tongQuan.shortages.menu_items.items.length > 0 && <>
        <h3 className={tieuDeNho}>Khách đặt chưa ra đủ</h3>
        <ul aria-label="Khách đặt chưa ra đủ" className={danhSach}>{tongQuan.shortages.menu_items.items.map((m, i) => <DongSo key={i}
          ten={m.name} phu={`Khách đặt ${m.ordered}, đã ra ${m.served}`} />)}</ul>
      </>}
      <DanhSachPhan ten="Đã ra · tại quán" rows={tongQuan.served_portions.rows.filter((r) => r.group === "in_store")}
        trong="Chưa có món nào đã ra tại quán." />
      <p className="text-sm text-muted-foreground">Phần đã ra tính tới {gioPhut(tongQuan.served_portions.read_at)}.</p>
    </>}
  </>;
}

function TabBan({ bang }: { bang?: BangVanHanh }) {
  if (!bang) return <p role="alert">Chưa đọc được tình hình bàn.</p>;
  if (bang.sessions.length === 0) return <p>Không có bàn nào đang ăn.</p>;
  return <ul aria-label="Từng bàn" className={danhSach}>{tungBan(bang.sessions).map((p) => {
    const tt = trangThaiPhien(p);
    const thieu = thieuCua(p);
    return <DongSo key={p.table_session_id} ten={nhanBan(p)}
      phu={p.first_ordered_at === null ? "Chưa có đơn nào được duyệt"
        : `${moTuTruoc(p, bang.sale_date) ? cauMoBan(p.first_ordered_at, bang.read_at) : `Gọi ${gioPhut(p.first_ordered_at)}, ${phutTruoc(bang.read_at, p.first_ordered_at)} phút trước`}${thieu ? `. Thiếu ${thieu}` : ""}`}
      so={tt === "thieu" ? <NhanKhoi kieu="danger">Còn thiếu</NhanKhoi> : tt === "du" ? <NhanKhoi kieu="ok">Đã ra đủ</NhanKhoi> : undefined} />;
  })}</ul>;
}

/** Đơn hẹn theo giờ khách cần, đơn không hẹn đứng cuối. */
function DanhSachHen({ hang }: { hang: HangChoChuQuan }) {
  const don = [...hang.active_orders].sort((a, b) =>
    (a.customer_needed_at === null ? 1 : 0) - (b.customer_needed_at === null ? 1 : 0)
    || Date.parse(a.customer_needed_at ?? a.created_at) - Date.parse(b.customer_needed_at ?? b.created_at));
  if (don.length === 0) return <p>Không có đơn hẹn giờ nào đang làm.</p>;
  return <ul aria-label="Đơn hẹn giờ" className={danhSach}>{don.map((d) => <DongSo key={d.sales_order_id}
    ten={`${tenKenhDon[d.channel_code]} · đơn ${d.sales_order_id}`}
    phu={`${d.lines.map((l) => `${l.quantity} ${l.item_name}`).join(", ")}${d.status === "delivering" ? " · đang đi giao" : ""}`}
    so={d.customer_needed_at ? <b>{gioPhut(d.customer_needed_at)}</b> : "Chưa hẹn giờ"} />)}</ul>;
}

function TabHen({ hang, loiHang, tongQuan }: { hang?: HangChoChuQuan; loiHang: boolean; tongQuan?: TongQuan }) {
  return <>
    {!hang ? <p role={loiHang ? "alert" : "status"}>{loiHang ? "Chưa đọc được đơn hẹn giờ." : "Đang đọc đơn hẹn giờ…"}</p>
      : <DanhSachHen hang={hang} />}
    <p className="text-sm text-muted-foreground">Quán nhận ship trước {SHOP_DELIVERY_HOURS.truoc} và sau {SHOP_DELIVERY_HOURS.sau}.</p>
    {!tongQuan ? <p role="alert">Chưa đọc được phần của đơn giao hàng.</p> : <>
      <DanhSachPhan ten="Giao hàng · đã ra" rows={tongQuan.served_portions.rows.filter((r) => r.group === "online")}
        trong="Chưa có món nào đã ra cho đơn giao hàng." />
      <DanhSachPhan ten="Giao hàng · còn thiếu" rows={tongQuan.missing_portions.rows.filter((r) => r.group === "online")}
        trong="Đơn giao hàng không còn thiếu món nào." />
    </>}
  </>;
}

export function NganTungBan({ tab, doiTab, dong }: { tab: TabBan; doiTab: (t: TabBan) => void; dong: () => void }) {
  const bang = useBangVanHanh();
  const hang = useHangCho();
  const tongQuan = useTongQuan();
  const b = bang.data;
  return <NganDay open onOpenChange={(o) => { if (!o) dong(); }} tieuDe="Món cần làm và từng bàn" className="sm:max-w-lg"
    moTa={b ? `${b.sessions.flatMap((p) => p.tables).length} bàn đang ăn, lúc ${gioPhut(b.read_at)}.` : "Chưa đọc được tình hình bàn."}>
    <BoChonLocCham nhan="Cách xem" cacMuc={cacTab} dangChon={tab} chon={(ma) => doiTab(ma as TabBan)}
      className="grid grid-cols-3 gap-1 [&_button]:h-auto [&_button]:px-2 [&_button]:whitespace-normal" />
    {tab === "mon" ? <TabMon bang={b} tongQuan={tongQuan.data} /> : tab === "ban" ? <TabBan bang={b} />
      : <TabHen hang={hang.data} loiHang={hang.isError} tongQuan={tongQuan.data} />}
    <Link href="/chu-quan/van-hanh" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Vận hành</Link>
  </NganDay>;
}

// ---- Phần *Bàn đang ăn* của khối *Bán hàng* ----
function DangAn({ b, moNgan }: { b: BangVanHanh; moNgan: () => void }) {
  const ban = soDoBan(b);
  const cot = Math.min(15, Math.max(1, ban.length));
  return <div className={`relative space-y-3 rounded-xl border bg-brand-soft p-3 text-brand-soft-foreground ${theSatMep} max-sm:border-x-0`}>
    <p className="text-sm font-semibold">Trong {ban.length} bàn của quán</p>
    <ul aria-label="Sơ đồ bàn" className="grid gap-0.5 text-sm tabular-nums" style={{ gridTemplateColumns: `repeat(${cot}, minmax(0, 1fr))` }}>
      {ban.map((x) => <li key={x.dining_table_id} className={`grid h-7 place-items-center overflow-hidden rounded-sm ${mauBan[x.trangThai]}`}>
        <span aria-hidden="true">{x.label.replace(/^bàn\s+/i, "")}</span>
        <span className="sr-only">{tenBanHien(x.label)}: {tenTrangThai[x.trangThai]}</span>
      </li>)}
    </ul>
    <p aria-hidden="true" className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
      {(["thieu", "du", "trong"] as const).map((t) => <span key={t} className="inline-flex items-center gap-1">
        <i className={`size-3 rounded-sm ${mauBan[t]}`} />{t === "thieu" ? "Còn thiếu món" : t === "du" ? "Đã ra đủ" : "Trống"}</span>)}
    </p>
    {/* Cả khối là vùng chạm của một nút duy nhất: lớp phủ after: của nút. */}
    <NutMoNgan onClick={moNgan} className="border-t border-brand/30 px-0 hover:bg-transparent after:absolute after:inset-0">Món cần làm và từng bàn</NutMoNgan>
  </div>;
}

/** Phần khách đã đặt mà bếp chưa ra và ô bàn ở trên không đếm tới; không còn phần nào thì không bày hàng. */
function DongConThieu({ ten, rows, moNgan }: { ten: string; rows: Phan[]; moNgan: () => void }) {
  const gom = new Map<string, number>();
  for (const r of rows) gom.set(r.component_name, (gom.get(r.component_name) ?? 0) + r.quantity);
  if (gom.size === 0) return null;
  return <div><DongMoNgan onClick={moNgan} chinh={`${ten} còn thiếu ${[...gom.values()].reduce((a, b) => a + b, 0)} phần`}
    phu={[...gom].map(([mon, so]) => `${so} ${mon.toLowerCase()}`).join(", ")} /></div>;
}

/** Đơn hẹn giờ và câu N4. Đọc hàng chờ khi phần này hiện ra, không đọc trước. */
function HenGio({ n4 }: { n4: { chinh: string; phu: string } | null }) {
  const hang = useHangCho();
  const co = hang.data ? hang.data.active_orders.length > 0 : hang.isError;
  if (!co && !n4) return null;
  return <div className="p-3">
    <h4 className="font-semibold">Đơn hẹn giờ</h4>
    {co && (hang.data ? <DanhSachHen hang={hang.data} /> : <p role="alert" className="text-sm">Chưa đọc được đơn hẹn giờ.</p>)}
    {n4 && <p className="pt-2"><b>{n4.chinh}</b><span className="block text-sm text-muted-foreground">{n4.phu}</span></p>}
  </div>;
}

/** VDB-04 A2: bàn mở từ trước ngày bán; phiên chưa có đơn duyệt thì xét theo đơn chờ duyệt. Chỉ đọc hàng chờ khi có phiên như thế, một lần, không theo chu kỳ. */
export function useBanBoQuen() {
  const b = useBangVanHanh().data, hang = useHangCho(!!b?.sessions.some((p) => !p.first_ordered_at));
  return b ? b.sessions.flatMap((p) => { const moc = moTuTruoc(p, b.sale_date, hang.data?.orders); return moc ? [{ phien: p, moc }] : []; }) : [];
}
/** Dòng đỏ ở đầu khối *Bán hàng*, đứng ngoài phần gập: ngoài giờ bán khối gập sẵn mà đó là lúc cần thấy bàn quên đóng. */
export function BanBoQuen() {
  const ds = useBanBoQuen();
  return ds.length > 0 && <div className="space-y-2 px-3 pb-3">
      {ds.map((x) => <Link key={x.phien.table_session_id} href={`/chu-quan/van-hanh#vh-ban-${x.phien.table_session_id}`} data-bo-quen
        className={`block rounded-xl border border-destructive bg-[var(--wait-late)] p-3 text-[var(--wait-late-foreground)]`}>
        <b className="block">{nhanBan(x.phien)} còn mở từ {ngayThang(x.moc)}</b><span className="text-sm">Chưa ai đóng, chạm để tới thẻ bàn ở Vận hành. {cauChuaCong(x) && `${cauChuaCong(x)}.`}</span></Link>)}
  </div>;
}
export function LucNay() {
  const bang = useBangVanHanh();
  const hang = useHangCho();
  const tongQuan = useTongQuan();
  const [tab, setTab] = useState<TabBan | null>(null);
  const b = bang.data;
  const d = tongQuan.data;
  // Bàn bỏ quên có dòng đỏ riêng ở đầu khối (`BanBoQuen`) nên thôi nằm ở *Bàn đợi lâu*.
  const boQuen = useBanBoQuen();
  const deXuat = useDeXuatNgay(!!useNgayBan()), dx = deXuat.data;
  const doiLau = dx?.proposals.find((x) => x.rule_code === "N7")?.params.tables.filter((x) => !boQuen.some((q) => q.phien.table_session_id === x.table_session_id)) ?? [];
  const n4 = dx?.proposals.find((x) => x.rule_code === "N4");
  const tenBan = (x: (typeof doiLau)[number]) => tenBanHien(x.table_labels.map(soBan).join(" + "));
  const moc = d?.read_at ?? b?.read_at;
  const pha = moc ? phaTu(moc) : null;
  const dangAn = b && soDoBan(b).filter((x) => x.trangThai !== "trong").length;
  const thieuBan = b && demThieu(chiaBoQuen(b).nay);
  const thieu = d?.missing_portions.rows.filter((r) => r.quantity > 0);
  const ten = !b ? "Bàn đang ăn" : dangAn === 0 ? "Không có bàn đang ăn" : `${dangAn} bàn đang ăn${thieuBan!.banh > 0 ? `, thiếu ${thieuBan!.banh} bánh` : ""}`;
  const tom = !b ? (bang.isError ? "Chưa đọc được tình hình bàn" : "Đang đọc tình hình bàn…")
    : doiLau.length > 0 ? `${doiLau.map(tenBan).join(", ")} đợi ${doiLau.map((x) => x.waiting_minutes).join(", ")} phút` : pha === "truoc" && dangAn === 0 ? "Khi có khách, món còn thiếu hiện ở đây" : undefined;
  return <KhoiNgay id="ban-ban" ma="LucNay" ten={ten} tom={tom}>
    <div className="space-y-3">
      {bang.isPending && <p role="status" className={leTrong}>Đang đọc tình hình bàn…</p>}
      {bang.isError && <LoiNguon>{b ? `Không đọc được tình hình bàn mới. Đang hiện bản đọc lúc ${gioPhut(b.read_at)}.`
        : "Chưa đọc được tình hình bàn, nên chưa biết bao nhiêu bàn đang ăn."}</LoiNguon>}
      {b && (b.sessions.length === 0 && pha !== "dang"
        ? <TheKhoi><p className="p-3">{pha === "truoc" ? "Khi có khách, bàn đang ăn và món còn thiếu hiện ở đây." : `Không còn bàn nào đang ăn${thieu?.length === 0 ? ", bếp không còn món nào phải làm" : ""}.`}</p>
          <NutMoNgan onClick={() => setTab("mon")}>Món đã ra và đơn hẹn giờ</NutMoNgan></TheKhoi>
        : <DangAn b={b} moNgan={() => setTab("mon")} />)}
      {tongQuan.isPending && <p role="status" className={leTrong}>Đang đọc phần của đơn giao hàng…</p>}
      {tongQuan.isError && <LoiNguon>{d ? `Không đọc được phần của đơn giao hàng mới. Đang hiện bản đọc lúc ${gioPhut(d.read_at)} của ngày bán ${ngayDu(d.sale_date)}.`
        : "Chưa đọc được phần của đơn giao hàng."}</LoiNguon>}
      {deXuat.isError && <LoiNguon>{dx ? `Chưa đọc lại được bàn đợi lâu. Đang hiện bản lúc ${gioPhut(dx.read_at)}.` : "Chưa đọc được bàn nào đợi lâu."}</LoiNguon>}
      <TheKhoi>
        {doiLau.length > 0 && <div className="px-3">
          <h4 className="font-semibold">Bàn đợi lâu, nên làm trước</h4>
          <ul aria-label="Bàn đợi lâu" className={danhSach}>{doiLau.map((x) => {
            const p = b?.sessions.find((s) => s.table_session_id === x.table_session_id), t = p && thieuCua(p);
            return <DongSo key={x.table_session_id} ten={tenBan(x)} phu={t ? `Thiếu ${t}` : "Còn thiếu món"} so={<b>{x.waiting_minutes} phút</b>} />;
          })}</ul></div>}
        {d && <>
          {/* Đã lỗi một lần thì giữ hàng cả lúc đang đọc lại: mở ngăn là đọc lại, mất nút thì đóng ngăn không còn chỗ trả focus. */}
          {!b && bang.errorUpdateCount > 0 && <DongConThieu ten="Khách tại quán" rows={thieu?.filter((r) => r.group === "in_store") ?? []} moNgan={() => setTab("mon")} />}
          <DongConThieu ten="Đơn giao, đến lấy, đặt trước" rows={thieu?.filter((r) => r.group === "online") ?? []} moNgan={() => setTab("hen")} />
        </>}
        <HenGio n4={n4 ? cauDeXuatNgay(n4, dx!.sale_date) : null} />
        <div className="px-3"><Link href="/chu-quan/van-hanh" className="inline-flex min-h-11 items-center underline underline-offset-4">Mở Vận hành</Link></div>
      </TheKhoi>
    </div>
    {tab && <NganTungBan tab={tab} doiTab={setTab} dong={() => setTab(null)} />}
  </KhoiNgay>;
}
