"use client";
// TKY-25 (ADR-187 điểm 7): khối *Quán nhìn từ sáu góc* của tuần, tháng, năm, theo hàm `kGoc` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Mỗi góc đọc đúng cửa mà khối của nó đọc (cùng khoá, nên không gọi thêm lần nào); nhãn do backend quyết. Cửa nào lỗi thì chỉ góc ấy báo.

import { BookOpen, ChartNoAxesColumn, ChevronRight, Coins, ListChecks, Settings, User, type LucideIcon } from "lucide-react";
import type { UseQueryResult } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import type { ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

import { KhoiLon, useToi } from "./an-hien";
import { doiPhanTram, laNgaySai, ngayGon, soKyTruoc, tienGon, useNhinChungKy, type DauKy, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { useConNguoiKy } from "./khoi-con-nguoi-ky";
import { dinhDangSo as so, soThapPhan } from "./khoi-doanh-thu-ky";
import { useKeToanKy } from "./khoi-ke-toan-ky";
import { useKhachKy } from "./khoi-khach-ky";
import { useMonKy } from "./khoi-mon-ky";
import { NhanKhoi, type KieuNhan } from "./khoi-ngay";
import { useTaiChinhKy } from "./khoi-tai-chinh-ky";
import { useVanHanhKy } from "./khoi-van-hanh-ky";

type K = components["schemas"];
type Muc = K["OwnerPeriodAngle"];
type Goc = { ten: string; toi: string; Hinh: LucideIcon; muc: Muc | "error" | null; cau: string };
const NHAN: Record<Muc | "error", { chu: string; kieu: KieuNhan }> = { ok: { chu: "Ổn", kieu: "ok" }, watch: { chu: "Để ý", kieu: "danger" }, not_enough: { chu: "Chưa đủ số", kieu: "info" }, error: { chu: "Chưa đọc được", kieu: "info" } };
const le = (s: string) => soThapPhan(s.replace(/\.0$/, "")), hoa = (s: string) => s[0].toUpperCase() + s.slice(1), noi = (ds: (string | false | null)[]) => ds.filter(Boolean).join(". ");

/** Hôm nay còn đang bán thì nhãn xét tới hôm qua, nên câu cũng nói số tới hôm qua; nếu không thì *Ổn* đứng cạnh "giảm 46%". */
const dangBan = (d: { period: DauKy; angle_basis: K["OwnerPeriodAngleBasis"] }) => d.angle_basis.to < d.period.to;
const chuaXong = (d: { period: DauKy; angle_basis: K["OwnerPeriodAngleBasis"] }) => d.angle_basis.to < d.period.from;

function banHang(d: K["OwnerPeriodOverview"]) {
  const p = d.angle_basis.percent;
  if (dangBan(d)) return noi([chuaXong(d) ? "Chưa có ngày nào bán xong để so" : p === null ? "Chưa có kỳ trước để so" : `Tới hết ${ngayGon(d.angle_basis.to)}, tiền bán ${doiPhanTram(p)} so với kỳ trước`, "Hôm nay còn đang bán"]);
  const n = d.current.revenue_per_sale_day_vnd, { ve } = soKyTruoc(d);
  return noi([ve && hoa(ve), n !== null && `${ve ? "Đang bán" : "Bán"} ${tienGon(n)} một ngày`, !ve && "Chưa có kỳ trước để so"]);
}
function khach(d: K["OwnerPeriodCustomers"]) {
  const s = d.ratings, p = d.returning.returning_percent;
  return noi([s.average === null ? "Chưa bàn nào chấm sao" : `Chấm ${le(s.average)} sao, ${so(s.count)} lượt`, p !== null && `${so(p)}% đơn mang đi là khách cũ`]);
}
function vanHanh(d: K["OwnerPeriodOperations"]) {
  const n = d.current;
  if (n.days === 0) return "Chưa có ngày bán nào xong";
  // Ngày nào cũng thiếu số thì số 0 ngày trơn tru không có nghĩa là quán vướng cả kỳ.
  const thieuHet = n.incomplete_days === n.days;
  return noi([thieuHet ? "Chưa đủ số để nói ngày nào trơn tru" : `${so(n.smooth_days)} trên ${so(n.days)} ngày trơn tru`, !thieuHet && n.incomplete_days > 0 && `${so(n.incomplete_days)} ngày chưa đủ số`, n.peak_wait_minutes !== null && `Khách chờ ${le(n.peak_wait_minutes)} phút giờ đông`]);
}
function conNguoi(d: K["OwnerPeriodPeople"]) {
  const x = d.staffing, s = d.stations;
  return noi([x.days === 0 ? "Chưa có ngày bán nào xong" : x.short_handed_days > 0 ? `Thiếu người ${so(x.short_handed_days)} ngày` : x.unrecorded_days > 0 ? `${so(x.unrecorded_days)} trên ${so(x.days)} ngày chưa khai đủ ai làm` : "Đủ người mọi ngày đã bán xong",
    s.recorded && s.thin_stations > 0 && `${so(s.thin_stations)} việc chưa đủ hai người làm được`]);
}
function taiChinh(d: K["OwnerPeriodFinance"]) {
  const x = d.profit, h = d.break_even, p = d.angle_basis.percent, hoa = h && `Bán ${tienGon(h.per_day_vnd)} một ngày là hoà vốn`;
  if (dangBan(d)) return noi([chuaXong(d) || p === null ? "Chưa có ngày nào bán xong để tính lãi" : `Tới hết ${ngayGon(d.angle_basis.to)}, ${p < 0 ? "đang lỗ" : `lãi ${so(p)}%`}${d.angle_basis.missing_costs ? ", còn khoản chưa trừ" : ""}`, hoa]);
  return noi([!x || x.profit_percent === null ? "Chưa có số để tính lãi" : `${x.profit_vnd < 0 ? "Đang lỗ" : `Lãi ${so(x.profit_percent)}%`}${x.status === "missing" ? ", còn khoản chưa trừ" : ""}`, hoa]);
}
function keToan(d: K["OwnerPeriodAccounting"]) {
  const k = d.till;
  if (k.days === 0) return "Chưa có ngày bán nào xong";
  return noi([k.off_days > 0 && `${so(k.off_days)} ngày két lệch`, k.open_days > 0 && `${so(k.open_days)} ngày chưa đối soát`, k.uncounted_days > 0 && `${so(k.uncounted_days)} ngày đóng mà không đếm`]) || `Cả ${so(k.days)} ngày két đều khớp`;
}

export function KhoiSauGoc({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const toi = useToi(), ban = useNhinChungKy(period, ngay), kh = useKhachKy(period, ngay), vh = useVanHanhKy(period, ngay), ng = useConNguoiKy(period, ngay), tc = useTaiChinhKy(period, ngay), kt = useKeToanKy(period, ngay), mon = useMonKy(period, ngay);
  /** Chưa có số thì các phần gập chưa dựng, nên tới khối (`khoi`), nơi có nút đọc lại. */
  function goc<T extends { angle: Muc }>(ten: string, khoi: string, phan: string | ((d: T) => string), Hinh: LucideIcon, q: UseQueryResult<T, ApiFailure>, cau: (d: T) => string): Goc {
    return { ten, toi: !q.data ? khoi : typeof phan === "string" ? phan : phan(q.data), Hinh, ...(q.data ? { muc: q.data.angle, cau: `${cau(q.data)}.` } : q.isError ? { muc: "error", cau: "Chạm để tới chỗ đọc lại." } : { muc: null, cau: "Đang đọc…" }) };
  }
  const cac = [ban, kh, vh, ng, tc, kt] as UseQueryResult<{ period: DauKy }, ApiFailure>[];
  if (cac.some((q) => laNgaySai(q.error))) return null;
  const co = cac.find((q) => q.data)?.data, rong = !!co && co.period.sale_days === 0;
  const ds = [goc("Bán hàng", "nhin", () => mon.data && mon.data.period.sale_days > 0 ? "mon-doi" : "mon", ChartNoAxesColumn, ban, banHang), goc("Khách", "kh", "kh-can", User, kh, khach), goc("Vận hành", "vh", (d) => d.current.days === 0 ? "vh" : "vh-khau", Settings, vh, vanHanh),
    goc("Con người", "nk", "nk-thay", ListChecks, ng, conNguoi), goc("Tài chính", "tc", "tc-hv", Coins, tc, taiChinh), goc("Kế toán", "kt", "kt-ket", BookOpen, kt, keToan)];
  const xong = ds.every((g) => g.muc !== null), can = ds.filter((g) => g.muc === "watch"), thieu = ds.filter((g) => g.muc === "not_enough" || g.muc === "error");
  return <KhoiLon ma="goc" cn="SauGocNhin" ten="Quán nhìn từ sáu góc"
    nhan={!rong && xong && (can.length > 0 ? <NhanKhoi kieu="danger">{can.length} góc cần để ý</NhanKhoi> : thieu.length > 0 ? <NhanKhoi kieu="info">{thieu.length} góc chưa đủ số</NhanKhoi> : <NhanKhoi kieu="ok">Cả sáu góc ổn</NhanKhoi>)}
    tom={rong ? "Kỳ này chưa có hoá đơn nào" : !xong ? undefined : can.length > 0 ? `Để ý: ${can.map((g, i) => i ? g.ten.toLowerCase() : g.ten).join(", ")}` : thieu.length > 0 ? "Góc đã đủ số thì chưa có gì phải lo" : "Chưa góc nào phải lo"}>
    {rong ? <p className="p-3">Kỳ này chưa có hoá đơn nào.</p> : <ul aria-label="Sáu góc nhìn" className="divide-y px-3">{ds.map((g) => <li key={g.ten}>
      <Button type="button" variant="ghost" onClick={() => toi(g.toi)} className="h-auto min-h-14 w-full justify-start gap-3 rounded-none px-0 py-2 text-left text-base font-normal whitespace-normal">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-muted"><g.Hinh className="size-4" /></span>
        <span className="min-w-0 flex-1 tabular-nums [overflow-wrap:anywhere]"><span className="flex flex-wrap items-center gap-2 font-semibold"><span>{g.ten}</span>{g.muc && <NhanKhoi kieu={NHAN[g.muc].kieu}>{NHAN[g.muc].chu}</NhanKhoi>}</span>
          <span className="block text-sm text-muted-foreground">{g.cau}</span></span>
        <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" /></Button></li>)}</ul>}
  </KhoiLon>;
}
