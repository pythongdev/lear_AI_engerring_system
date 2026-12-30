"use client";
// TKY-04 (ADR-186 điểm 1): kỳ Ngày của trang Tổng kết, bốn khối theo hàm `kBan`, `kLai`, `kNguoi`, `kChuyen` của bản mẫu
// docs/product/4-fe/thiet_ke/styke/tong-ket-v2.html, dùng lại phần của Quản lý hôm nay khi cùng nghĩa. Mọi số là số backend trả (ADR-086); món
// và người giữ thứ tự backend. Chưa có nguồn nên chưa bày: khối *Két* (P4-11), từng kênh, danh sách huỷ và hoàn của ngày cũ.

import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { cn } from "cn";

import { ChuyenDangXem, type DangXem } from "@/components/shared/chuyen-dang-xem";
import { call, type ApiFailure } from "@/lib/api/client";
import { useApi } from "@/lib/api/provider";
import type { components } from "@/lib/api/schema";

import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";

import { KhoiLon, PhanGap } from "./an-hien";
import { banCuaBot, chuBot, useMonDaBot } from "./bot-mon";
import { lechDen, thoiLuong, useGioCongNgay, type CongNguoi } from "./du-lieu-cong-ngay";
import { useViec } from "./du-lieu-giao-viec";
import { loiDocHomNay, phaCuaNgay, tenThoiTiet, tenThu, useGhiNhanh, useThoiTiet, viecHomNay } from "./du-lieu-hom-nay";
import { dongCua, useLoiLai, type LoiLai } from "./du-lieu-loi-lai";
import { useNhanXetNgay } from "./du-lieu-nhan-xet";
import { doiPhanTram, tienGon } from "./du-lieu-tong-ket-dai";
import { useToiThieuNgay } from "./du-lieu-tong-quan";
import { dinhDangSo as so, dinhDangTien as tien } from "./khoi-doanh-thu-ky";
import { DongSo, gioPhut, leTrong, NhanKhoi } from "./khoi-ngay";
import { chuaTickCong, LoiLaiNgay, NhanLoiLai } from "./loi-lai-ngay";
import { soBan, tenBanHien } from "./nhan-ban";
import { ngayThang } from "./gio-cho";
import { GioCoKhach } from "./nhip-ngay";
import { TienNguyenLieu } from "./tien-nguyen-lieu";

export type SoNgay = components["schemas"]["SaleDaySummary"];
export function useSoNgay(ngay: string | undefined) {
  const api = useApi();
  return useQuery<SoNgay, ApiFailure>({
    queryKey: ["sale-day-summary", ngay], enabled: ngay !== undefined,
    queryFn: async () => {
      const r = await call(api.GET("/sale-days/{sale_date}/summary", { params: { path: { sale_date: ngay! } } }));
      if (!r.ok) throw r.failure;
      return r.data;
    },
  });
}

/** Ngày đang xem còn bán thì chưa so phần trăm được: hôm nay mới nửa buổi, tuần trước là cả ngày. */
const xongNgay = (ngay: string, d: SoNgay) => phaCuaNgay({ sale_date: ngay, read_at: d.supply_reminders.read_at }) === "cuoi";
function soTuanTruoc(ngay: string, d: SoNgay): { ve: string | null; cau: string } {
  const t = d.last_week, thu = tenThu(t.sale_date);
  if (t.order_count === 0) return { ve: null, cau: `${thu} tuần trước không bán nên chưa so được.` };
  if (!xongNgay(ngay, d)) return { ve: null, cau: `Còn đang bán. ${thu} tuần trước cả ngày bán ${tien(t.total_vnd)}.` };
  if (t.revenue_percent === null) return { ve: null, cau: `${thu} tuần trước không có tiền bán để so.` };
  const ve = t.revenue_percent === 0 ? `bằng ${thu} tuần trước` : `${doiPhanTram(t.revenue_percent)} so với ${thu} tuần trước`;
  return { ve, cau: `${ve.charAt(0).toUpperCase()}${ve.slice(1)}, hôm ấy bán ${tien(t.total_vnd)}.` };
}
export const oBan = (ngay: string, d: SoNgay) => ({ ma: "ban", ten: "Bán", khoi: "Tiền bán và món", so: tienGon(d.revenue.total_vnd),
  duoi: xongNgay(ngay, d) && d.last_week.revenue_percent !== null ? doiPhanTram(d.last_week.revenue_percent) : `${so(d.order_count)} đơn` });
export const oLai = (x: LoiLai) => ({ ma: "lai", ten: "Lãi", khoi: "Lời lãi", so: x.profit_vnd < 0 ? "Lỗ" : x.profit_percent === null ? "–" : `${x.profit_percent}%`,
  duoi: x.status === "missing" ? "thiếu số" : x.status === "provisional" ? "tạm tính" : "tiền bán", can: x.profit_vnd < 0 });
export const oNguoi = (d: SoNgay) => ({ ma: "ng", ten: "Người", khoi: "Người làm", ...(chuaTickAi(d) ? { so: "–", duoi: "chưa tick" } : { so: String(d.staff.filter((n) => n.worked).length), duoi: "đi làm" }) });
/** Có bán mà không ai được tick công là chưa ghi, không phải không người nào làm. */
const chuaTickAi = (d: SoNgay) => d.order_count > 0 && !d.staff.some((n) => n.worked);

function DocPhan<T>({ q, ten, children }: { q: UseQueryResult<T, unknown>; ten: string; children: (d: T) => ReactNode }) {
  return <div className="space-y-2 px-3 pb-3">
    {!q.data && !q.isError && <p role="status">Đang đọc {ten}…</p>}
    {q.isError && <p role="alert" className="text-sm">{q.data ? "Không đọc được bản mới. Đang hiện bản đọc trước." : `Chưa đọc được ${ten}.`} {loiDocHomNay(q.error)}</p>}
    {q.data && children(q.data)}
  </div>;
}

// ---- 1. Tiền bán và món ----
function O({ ten, vnd }: { ten: string; vnd: number }) {
  return <div className="min-w-0 px-1 py-2"><dt className="text-sm text-muted-foreground">{ten}</dt><dd className="text-base font-bold [overflow-wrap:anywhere]">{tien(vnd)}</dd></div>;
}
type TienBan = { ngay: string; d: SoNgay | undefined; docLai: () => void; dangDoc: boolean };
export function KhoiTienBan({ d, docLai, dangDoc, ngay }: TienBan) {
  if (d) return <TienBanCoSo ngay={ngay} d={d} />;
  return <KhoiLon ma="ban" cn="TienBanVaMon" ten="Tiền bán và món" tomKhiAn tom="Chưa đọc được">
    <KhoiTrangThaiDoc className={cn(leTrong, "py-3")} dangTaiLanDau={false} chuTai="" loi="Không đọc được tổng kết. Hãy thử lại." docLai={docLai} chuDocLai="Đọc lại" dangDocLai={dangDoc} />
    <GioCoKhach />
  </KhoiLon>;
}
function TienBanCoSo({ ngay, d }: { ngay: string; d: SoNgay }) {
  const r = d.revenue, ss = soTuanTruoc(ngay, d);
  return <KhoiLon ma="ban" cn="TienBanVaMon" ten="Tiền bán và món" tomKhiAn tom={[tien(r.total_vnd), ss.ve].filter(Boolean).join(", ")}
    nhan={<NhanKhoi kieu={r.reconciliation_status === "reconciled" ? "ok" : "info"}>{r.reconciliation_status === null ? "Chưa đối soát" : r.reconciliation_status === "reconciled" ? "Đã đối soát" : r.reconciliation_status === "uncounted" ? "Không đếm két" : "Đã mở lại đối soát"}</NhanKhoi>}>
    <div className="space-y-4 p-3 tabular-nums">
      <div className="space-y-1"><p className="text-3xl font-bold tracking-tight [overflow-wrap:anywhere]">{tien(r.total_vnd)}</p>
        <p className="text-sm text-muted-foreground">{so(d.order_count)} đơn. {ss.cau}</p></div>
      <dl className="grid grid-cols-3 divide-x rounded-lg border text-center"><O ten="Tại bàn" vnd={r.table_session_vnd} /><O ten="Mang đi" vnd={r.standalone_vnd} /><O ten="Hoàn lại" vnd={r.refunds_vnd} /></dl>
      {r.paper_entries_pending > 0 && <p className="text-sm">{r.paper_entries_pending} mục sổ giấy còn chờ nhập, nên tiền bán còn thiếu.</p>}
      {d.paid_earlier_bills.length > 0 && <div className="rounded-lg border p-3 text-sm"><h4 className="font-semibold">Khách trả từ hôm trước, ngày này mới ghi</h4>
        <ul aria-label="Khách trả từ hôm trước" className="divide-y">{d.paid_earlier_bills.map((b) => <DongSo key={b.bill_id} ten={tenBanHien(b.tables.map(soBan).join(" + "))} phu={`Khách trả từ ngày ${ngayThang(`${b.opened_on}T00:00:00+07:00`)}`}
          so={<>{b.cash_vnd > 0 && <span className="block"><b>{tien(b.cash_vnd)}</b> tiền mặt</span>}{b.transfer_vnd > 0 && <span className="block"><b>{tien(b.transfer_vnd)}</b> chuyển khoản</span>}</>} />)}</ul>
        <p className="text-muted-foreground">Tiền bán đã gồm các khoản này.{d.paid_earlier_bills.some((b) => b.cash_vnd > 0) && " Két của ngày này không có phần tiền mặt ấy, nên lúc đếm sẽ thiếu đúng số đó."}{d.paid_earlier_bills.some((b) => b.transfer_vnd > 0) && " Tin báo có của phần chuyển khoản nằm ở ngày khách trả."}</p></div>}
    </div>
    <MonDaBan d={d} />
    <GioCoKhach />
  </KhoiLon>;
}
function MonDaBan({ d }: { d: SoNgay }) {
  const [dang, setDang] = useState<DangXem>("the");
  const nhom = [
    { ten: "Món", ds: d.best_sellers.items.map((m) => ({ ma: m.menu_item_id, ten: m.name, so: m.quantity })) },
    { ten: "Combo", ds: d.best_sellers.combos.map((m) => ({ ma: m.menu_combo_id, ten: m.name, so: m.quantity })) },
  ].filter((n) => n.ds.length > 0);
  const dau = nhom[0]?.ds[0];
  return <PhanGap id="ban-mon" ma="MonDaBan" ten="Món đã bán" tom={dau ? `${dau.ten}, ${so(dau.so)}` : "Chưa bán món nào trong ngày"}><div className="space-y-2 px-3 pb-3">
    {nhom.length === 0 ? <p>Chưa bán món nào trong ngày.</p> : <ChuyenDangXem nhan="Dạng hiển thị món đã bán" dangChon={dang} chon={setDang} />}
    {nhom.map((n) => { const max = Math.max(1, ...n.ds.map((m) => m.so)); return <div key={n.ten} role="group" aria-label={n.ten}>
      <h4 className="pt-1 text-sm font-semibold text-muted-foreground">{n.ten}</h4>
      <ul className={cn("tabular-nums", dang === "gon" ? "grid grid-cols-1 gap-x-6 sm:grid-cols-2" : "divide-y")}>{n.ds.map((m) => dang === "gon"
        ? <li key={m.ma} className="flex justify-between gap-3 py-1 text-sm"><span className="min-w-0 [overflow-wrap:anywhere]">{m.ten}</span><b>{so(m.so)}</b></li>
        : <DongSo key={m.ma} so={<b>{so(m.so)}</b>} ten={dang === "danh-sach" ? m.ten : <>{m.ten}<span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${Math.round(m.so * 100 / max)}%` }} /></>} />)}</ul></div>; })}
  </div></PhanGap>;
}

// ---- 2. Lời lãi ----
export function KhoiLaiNgay({ ngay, tuanTruoc }: { ngay: string; tuanTruoc: SoNgay["last_week"] | undefined }) {
  const x = useLoiLai(ngay).data, cu = useLoiLai(tuanTruoc && tuanTruoc.order_count > 0 ? tuanTruoc.sale_date : undefined).data;
  return <KhoiLon ma="lai" cn="LoiLaiNgay" ten="Lời lãi" tomKhiAn nhan={x && <NhanLoiLai x={x} />}
    tom={x && `${x.profit_vnd < 0 ? "Lỗ" : "Lãi"} ${tien(Math.abs(x.profit_vnd))}${x.profit_vnd >= 0 && x.profit_percent !== null ? `, bằng ${x.profit_percent}% tiền bán` : ""}`}>
    <LoiLaiNgay />
    {cu && <p className="p-3 text-sm text-muted-foreground tabular-nums">{tenThu(cu.sale_date)} tuần trước {cu.profit_vnd < 0 ? "lỗ" : "lãi"} {tien(Math.abs(cu.profit_vnd))}{cu.status === "final" ? "" : cu.status === "missing" ? ", còn thiếu số" : ", tạm tính"}.</p>}
    <TienNguyenLieu ngay={ngay} />
  </KhoiLon>;
}

// ---- 3. Người làm ----
const NGUON_CONG = { recorded_day: "đã điền", recorded_week: "phần của số tuần", suggested: "máy gợi ý", missing: "chưa tính được" } as const;
type Nguoi = { id: number; ten: string; may: SoNgay["staff"][number] | undefined; gio: CongNguoi | undefined; cong: LoiLai["wages"][number] | undefined };
const demMay = (n: Nguoi["may"]) => !n ? "" : [n.counter_orders > 0 && `${so(n.counter_orders)} đơn ghi ở quầy`, n.deliveries > 0 && `${so(n.deliveries)} lần đi giao`,
  n.cancellations > 0 && `${so(n.cancellations)} lần huỷ`, n.refunds > 0 && `${so(n.refunds)} lần hoàn tiền`].filter(Boolean).join(", ");
const CHUA_DOC = "chưa đọc được";
const den = (g: CongNguoi | undefined, loi: boolean) => loi ? CHUA_DOC : !g?.arrived_at ? "chưa ghi" : `${gioPhut(g.arrived_at)}${g.arrive_at ? `, ${lechDen(g.arrive_at, g.arrived_at)}` : ""}`;
const ve = (g: CongNguoi | undefined, loi: boolean) => loi ? CHUA_DOC : g?.left_at ? gioPhut(g.left_at) : "chưa ghi";
const lam = (g: CongNguoi | undefined, loi: boolean) => loi ? CHUA_DOC : g?.worked_minutes == null ? "chưa tính được" : `${thoiLuong(g.worked_minutes)}${g.is_provisional ? ", tạm tính" : ""}`;
/** `d` thiếu là cửa tổng kết ngày hỏng: người và tiền công vẫn lấy ở hai cửa kia, chỉ số máy đếm và ô tick là chưa biết. */
export function KhoiNguoiLam({ ngay, d }: { ngay: string; d: SoNgay | undefined }) {
  const [dang, setDang] = useState<DangXem>("the");
  const qGio = useGioCongNgay(ngay), qLai = useLoiLai(ngay), staff = d?.staff ?? [], gio = qGio.data?.people ?? [], cong = qLai.data?.wages ?? [];
  const ten = new Map<number, string>([...staff.map((n) => [n.person_id, n.display_name] as const), ...gio.map((n) => [n.worker_person_id, n.worker_name] as const), ...cong.map((n) => [n.worker_person_id, n.worker_name] as const)]);
  const ds: Nguoi[] = [...ten].map(([id, t]) => ({ id, ten: t, may: staff.find((n) => n.person_id === id), gio: gio.find((n) => n.worker_person_id === id), cong: cong.find((n) => n.worker_person_id === id) }));
  const loiGio = qGio.isError && !qGio.data, loiCong = qLai.isError && !qLai.data;
  const soLam = staff.filter((n) => n.worked).length, tc = qLai.data && dongCua(qLai.data, "wages")?.amount_vnd;
  const dau = !d ? "Chưa đọc được ai đi làm" : chuaTickAi(d) ? "Chưa tick công cho ai" : `${soLam} người đi làm`;
  const chuCong = (n: Nguoi) => !n.cong ? "–" : n.cong.amount_vnd === null ? "Chưa tính được" : tien(n.cong.amount_vnd);
  const nguon = (n: Nguoi) => n.cong && n.cong.amount_vnd !== null ? NGUON_CONG[n.cong.source] : "";
  return <KhoiLon ma="ng" cn="NguoiLamNgay" ten="Người làm" tom={`${dau}${tc == null || (tc === 0 && ds.length === 0) ? "" : `, tiền công ${tien(tc)}`}`}>
    <div id="ng-cong" className="scroll-mt-2 space-y-2 p-3 tabular-nums">
      {(!d || qGio.isError || qLai.isError) && <p role="alert" className="text-sm">Chưa đọc được {[!d && "ô tick công và số máy đếm", qGio.isError && "giờ làm", qLai.isError && "tiền công"].filter(Boolean).join(", ")} của ngày này.</p>}
      {ds.length === 0 ? d && !loiGio && !loiCong && <p>Chưa có ai được tick công ngày này.{d.order_count > 0 && <>{qLai.data && chuaTickCong(qLai.data) && " Ngày này có bán, nên lãi chưa trừ tiền công."} <Link href="/chu-quan/nhan-vien" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Mở Nhân viên để tick</Link></>}</p> : <ChuyenDangXem nhan="Dạng hiển thị người làm" dangChon={dang} chon={setDang} />}
      {dang === "the" && <ul aria-label="Người làm" className="space-y-2">{ds.map((n) => <li key={n.id} className="rounded-lg border p-3">
        <div className="flex justify-between gap-3"><h4 className="min-w-0 font-semibold [overflow-wrap:anywhere]">{n.ten}</h4><b className="shrink-0">{chuCong(n)}</b></div>
        {n.may && !n.may.worked && <p className="text-sm">Chưa tick công</p>}
        <dl className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">{([["Giờ đến", den(n.gio, loiGio)], ["Giờ về", ve(n.gio, loiGio)], ["Làm", lam(n.gio, loiGio)], ["Tiền công", nguon(n) || (loiCong ? CHUA_DOC : "chưa có số")]] as const)
          .map(([a, b]) => <div key={a}><dt className="text-muted-foreground">{a}</dt><dd>{b}</dd></div>)}</dl>
        {demMay(n.may) && <p className="mt-1 text-sm text-muted-foreground">{demMay(n.may)}</p>}</li>)}</ul>}
      {dang === "danh-sach" && <ul aria-label="Người làm" className="divide-y">{ds.map((n) => <DongSo key={n.id} ten={n.ten}
        phu={[n.may && !n.may.worked && "chưa tick công", `đến ${den(n.gio, loiGio)}`, demMay(n.may)].filter(Boolean).join(". ")} so={<><b>{chuCong(n)}</b>{nguon(n) && <span className="block text-sm text-muted-foreground">{nguon(n)}</span>}</>} />)}</ul>}
      {dang === "gon" && <ul aria-label="Người làm" className="divide-y">{ds.map((n) => <li key={n.id} className="flex justify-between gap-3 py-2 text-sm"><span className="min-w-0 [overflow-wrap:anywhere]">{n.ten}</span><b className="shrink-0">{chuCong(n)}</b></li>)}</ul>}
      <p className="text-sm text-muted-foreground">Máy chỉ đếm, không chấm và không xếp thứ tự.</p>
    </div>
  </KhoiLon>;
}

// ---- 4. Chuyện trong ngày ----
export function KhoiChuyenNgay({ ngay }: { ngay: string }) {
  const troi = useThoiTiet(ngay), min = useToiThieuNgay(ngay), viec = useViec(), nx = useNhanXetNgay(ngay), ghi = useGhiNhanh(ngay), bot = useMonDaBot(ngay);
  const w = troi.data?.weather_day, chuTroi = !troi.data ? null : !w ? "Thời tiết chưa ghi" : w.codes.length > 0 ? w.codes.map((m) => tenThoiTiet[m]).join(", ") : "Không tick ô nào";
  const cuaNgay = viec.data ? viecHomNay(viec.data.assigned_tasks, ngay) : null, xong = cuaNgay?.filter((v) => v.done).length ?? 0;
  const sao = nx.data?.sessions.flatMap((p) => p.ratings.filter((r) => r.hidden_at === null).map((r) => ({ p, r }))) ?? [];
  const ghiChu = nx.data?.sessions.flatMap((p) => p.notes.filter((n) => n.hidden_at === null).map((n) => ({ p, n }))) ?? [];
  const dong = ghi.data?.notes ?? [], con = dong.filter((g) => g.done_at === null).length, qm = min.data?.daily_minimum;
  const ban = (p: { tables: string[] }) => tenBanHien(p.tables.map(soBan).join(" + "));
  return <KhoiLon ma="ch" cn="ChuyenTrongNgay" ten="Chuyện trong ngày" tom={[chuTroi, nx.data && (sao.length > 0 ? `${sao.length} lượt chấm sao` : "chưa bàn nào chấm sao"), ghi.data && `${dong.length} ghi nhanh`].filter(Boolean).join(", ") || "Đang đọc…"}>
    <PhanGap id="ch-troi" ma="ThoiTietVaViec" ten={chuTroi ?? "Thời tiết"} tom={cuaNgay ? `Việc giao xong ${xong}/${cuaNgay.length}` : undefined}><DocPhan q={troi} ten="thời tiết">{() => <ul className="divide-y">
      <DongSo ten="Thời tiết" phu={w?.note ?? undefined} so={w ? chuTroi : "Chưa ghi"} />
      <DongSo ten="Số tối thiểu đã đặt" phu="Bánh và trứng, số người" so={qm ? `${so(qm.minimum_banh)}, ${qm.minimum_workers} người` : min.isError ? "Chưa đọc được" : min.data ? "Chưa đặt" : "…"} />
      <DongSo ten="Việc giao" phu={!cuaNgay || cuaNgay.length === 0 ? undefined : xong < cuaNgay.length ? `Còn ${cuaNgay.length - xong} việc chưa đánh dấu xong` : "Đã xong hết"} so={cuaNgay ? cuaNgay.length === 0 ? "Không có" : `${xong}/${cuaNgay.length}` : viec.isError ? "Chưa đọc được" : "…"} />
    </ul>}</DocPhan></PhanGap>
    <PhanGap id="ch-bot" ma="MonDaBot" ten={bot.data?.cuts.length ? `Món đã bỏ, ${bot.data.cuts.length} lần` : "Món đã bỏ"} tom={bot.data?.cuts.length === 0 ? "Không bỏ món nào" : undefined}><DocPhan q={bot} ten="món đã bỏ">{(b) => b.cuts.length === 0
      ? <p>Ngày này không bàn nào bỏ món sau khi gọi.</p>
      : <ul aria-label="Món đã bỏ" className="divide-y">{b.cuts.map((c) => <DongSo key={c.order_line_cut_id} ten={`${banCuaBot(c)}: ${c.item_name}`} phu={chuBot(c)} so={<b>{c.quantity} suất</b>} />)}</ul>}</DocPhan></PhanGap>
    <PhanGap id="ch-sao" ma="SaoTrongNgay" ten={sao.length > 0 ? `Khách chấm sao, ${sao.length} lượt` : "Khách chấm sao"} tom={!nx.data ? undefined : ghiChu.length > 0 ? `${ghiChu.length} ghi chú của quán` : sao.length === 0 ? "Chưa bàn nào chấm" : "Không có ghi chú"}><DocPhan q={nx} ten="nhận xét">{() => <>
      {sao.length === 0 && ghiChu.length === 0 && <p>Khách quét mã ở bàn có thể chấm sao sau khi ăn. Ngày này chưa bàn nào chấm.</p>}
      {sao.length > 0 && <ul aria-label="Sao của khách" className="divide-y">{sao.map(({ p, r }) => <DongSo key={r.table_session_rating_id} ten={ban(p)} phu={`Vào ${gioPhut(p.opened_at)}, chấm lúc ${gioPhut(r.created_at)}`} so={<b>{r.stars} sao</b>} />)}</ul>}
      {ghiChu.length > 0 && <ul aria-label="Ghi chú của quán" className="divide-y">{ghiChu.map(({ p, n }) => <DongSo key={n.table_session_note_id} ten={n.body} phu={`${ban(p)}, ghi lúc ${gioPhut(n.created_at)}`} />)}</ul>}
    </>}</DocPhan></PhanGap>
    <PhanGap id="ch-ghi" ma="GhiNhanhNgay" ten={dong.length > 0 ? `Ghi nhanh, ${dong.length} dòng` : "Ghi nhanh"} nhan={con > 0 && <NhanKhoi kieu="info">Còn {con} chưa xong</NhanKhoi>} tom={ghi.data && (dong.length === 0 ? "Không ghi gì" : con > 0 ? undefined : "Đã xong hết")}><DocPhan q={ghi} ten="ghi nhanh">{() => dong.length === 0 ? <p>Ngày này không có ghi nhanh nào.</p>
      : <ul aria-label="Ghi nhanh" className="divide-y">{dong.map((g) => <DongSo key={g.quick_note_id} ten={g.body || "Ghi âm"} phu={`Ghi lúc ${gioPhut(g.created_at)}`} so={g.done_at ? "Xong" : "Chưa xong"} />)}</ul>}</DocPhan></PhanGap>
  </KhoiLon>;
}

/** Nguyên liệu sắp hết là số của lúc này nên không bày ở sổ một ngày (T-407); đang xem hôm nay hay ngày cũ đều dẫn sang chỗ có nó. */
export function DanNguyenLieu({ toi }: { toi: string }) {
  return <p className={cn("text-sm text-muted-foreground", leTrong)}>Nguyên liệu sắp hết là số của lúc này, không theo ngày đang xem: xem khối{" "}
    <Link href={toi} className="inline-flex min-h-11 items-center underline underline-offset-4">Nguyên liệu</Link> ở Quản lý hôm nay.</p>;
}
