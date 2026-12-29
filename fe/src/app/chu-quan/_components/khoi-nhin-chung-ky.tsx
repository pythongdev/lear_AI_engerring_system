"use client";
// TKY-03 (ADR-186): khối *Nhìn chung* của tuần, tháng, năm, theo hàm `kNhin`, `nhip` của bản mẫu
// docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html. *Bán qua đâu* là phần của TKY-25. Mọi số tiền và phần trăm là số backend.

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ChevronRight, Coins, ChartNoAxesColumn, Settings, type LucideIcon } from "lucide-react";
import { cn } from "cn";

import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";
import { congNgay } from "@/components/shared/du-lieu-bao-nghi";
import { Button } from "@/components/ui/button";

import { KhoiLon, PhanGap, useToi } from "./an-hien";
import { loiDocHomNay, phaTu, tenThoiTiet, thuCua } from "./du-lieu-hom-nay";
import {
  doiPhanTram, duongKy, laNgaySai, ngayCaoThap, ngayGon, soKyTruoc, soTrieu, thuNgay, tienGon, useNhinChungKy, type LaiKy, type MaKyDai, type NgayKy, type NhinChungKy,
} from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so, dinhDangTien as tien, tenKenh } from "./khoi-doanh-thu-ky";
import { dieuVanHanh, useVanHanhKy } from "./khoi-van-hanh-ky";
import { DeXuatKy } from "./khoi-de-xuat-ky";
import { gioPhut, leTrong, ngayDu, NhanKhoi } from "./khoi-ngay";

const vienNo = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset";
const LOP_NUT = "inline-flex min-h-11 items-center rounded-lg border px-3 text-sm font-semibold hover:bg-muted";

export function KhoiNhinChungKy({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useNhinChungKy(period, ngay), d = laNgaySai(q.error) ? undefined : q.data;
  const coBan = !!d && d.period.sale_days > 0;
  return <KhoiLon ma="nhin" cn="NhinChung" ten="Nhìn chung" tomKhiAn
    nhan={d?.profit && coBan && d.profit.status !== "final" && <NhanKhoi kieu={d.profit.status === "missing" ? "danger" : "info"}>{d.profit.status === "missing" ? "Còn thiếu số" : "Tạm tính"}</NhanKhoi>}
    tom={!d ? undefined : !coBan ? "Chưa có hoá đơn nào" : [`Bán ${tienGon(d.current.revenue.total_vnd)}`, d.profit && cauLai(d.profit), soKyTruoc(d).ve].filter(Boolean).join(", ")}>
    <KhoiTrangThaiDoc className={cn(leTrong, "py-3")} dangTaiLanDau={!q.data && !q.isError && ngay !== undefined} chuTai="Đang đọc phần Nhìn chung…"
      loi={q.isError ? laNgaySai(q.error) ? "Ngày không hợp lệ. Hãy chọn lại kỳ." : `${d ? "Không đọc được bản mới. Đang hiện bản đọc trước." : "Chưa đọc được phần Nhìn chung."} ${loiDocHomNay(q.error)}` : undefined}
      docLai={laNgaySai(q.error) ? undefined : () => void q.refetch()} chuDocLai="Đọc lại" dangDocLai={q.isFetching} />
    {d && !coBan && <ChuaBan d={d} />}
    {d && coBan && <TongQuat d={d} period={period} ngay={ngay} />}
    {d && coBan && <Nhip key={`${d.period.code}${d.period.from}`} d={d} />}
    {d && coBan && <QuaDau d={d} />}
    {d?.profit && coBan && <TienDiDau x={d.profit} truoc={d.period.previous_comparable ? d.previous_profit : null} />}
    {d && <DeXuatKy ky={d.period} />}
  </KhoiLon>;
}

const cauLai = (x: LaiKy) => x.profit_vnd < 0 ? `lỗ ${tienGon(Math.abs(x.profit_vnd))}` : x.profit_percent === null ? null : `lãi ${x.profit_percent}%`;

function ChuaBan({ d }: { d: NhinChungKy }) {
  const dau = d.period.first_sale_date;
  return <p className="p-3">{dau === null ? "Máy chưa có hoá đơn nào. Bán đơn đầu tiên xong thì trang này có số."
    : dau > d.period.to ? `Kỳ này trước ngày dùng máy, nên chưa có số. Số có từ ${ngayDu(dau)}.` : "Kỳ này chưa có hoá đơn nào."}</p>;
}

type OKy = { d: NhinChungKy; period: MaKyDai; ngay: string | undefined };
function TongQuat({ d, period, ngay }: OKy) {
  const n = d.current, x = d.profit, dangBan = d.period.to === d.period.today && phaTu(d.read_at) === "dang";
  return <div className="space-y-4 p-3">
    <div className="space-y-1">
      <p className="text-3xl font-bold tracking-tight tabular-nums [overflow-wrap:anywhere]">{tien(n.revenue.total_vnd)}</p>
      <p className="text-sm text-muted-foreground tabular-nums">{soKyTruoc(d).cau}{n.revenue_per_sale_day_vnd !== null && ` Mỗi ngày bán ${tien(n.revenue_per_sale_day_vnd)}.`}
        {dangBan && ` Hôm nay mới tính tới ${gioPhut(d.read_at)}.`}</p>
    </div>
    <dl className="grid grid-cols-3 divide-x rounded-lg border text-center tabular-nums">
      <O ten={x && x.profit_vnd < 0 ? "Lỗ" : "Lãi"} do={!!x && x.profit_vnd < 0}>{x ? tienGon(Math.abs(x.profit_vnd)) : "Chưa có"}</O>
      <O ten="Đơn">{so(n.order_count)}</O>
      <O ten="Mỗi đơn">{n.revenue_per_order_vnd === null ? "–" : tien(n.revenue_per_order_vnd)}</O>
    </dl>
    <DangChuY d={d} period={period} ngay={ngay} />
  </div>;
}
function O({ ten, do: do_ = false, children }: { ten: string; do?: boolean; children: ReactNode }) {
  return <div className="min-w-0 px-1 py-2"><dt className="text-sm text-muted-foreground">{ten}</dt><dd className={cn("text-base font-bold [overflow-wrap:anywhere]", do_ && "text-destructive")}>{children}</dd></div>;
}

/** Chỉ điều đã có số (A2). Khối của các bước sau thêm điều của nó vào đây, tối đa ba. */
function DangChuY({ d, period, ngay }: OKy) {
  const vanHanh = useVanHanhKy(period, ngay).data, vh = vanHanh && dieuVanHanh(vanHanh);
  const toi = useToi(), ds: { ma: string; toi: string; Hinh: LucideIcon; ten: string; phu: string }[] = [];
  const thang = d.monthly.filter((m) => m.revenue_per_sale_day_vnd !== null);
  if (d.period.code === "year" && thang.length > 1) {
    const thap = thang.reduce((a, b) => b.revenue_per_sale_day_vnd! < a.revenue_per_sale_day_vnd! ? b : a);
    const cao = thang.reduce((a, b) => b.revenue_per_sale_day_vnd! > a.revenue_per_sale_day_vnd! ? b : a);
    ds.push({ ma: "nhip", toi: "nhin-nhip", Hinh: ChartNoAxesColumn, ten: `Đông nhất tháng ${soThang(cao.month)}, vắng nhất tháng ${soThang(thap.month)}`,
      phu: `Mỗi ngày bán ${tienGon(cao.revenue_per_sale_day_vnd!)}, tháng vắng nhất ${tienGon(thap.revenue_per_sale_day_vnd!)}.` });
  } else {
    const { cao, thap } = ngayCaoThap(d);
    if (cao && thap && cao !== thap) ds.push({ ma: "nhip", toi: "nhin-nhip", Hinh: ChartNoAxesColumn, ten: `Bán nhiều nhất ${thuNgay(cao.sale_date)}, ${tienGon(cao.total_vnd)}`,
      phu: `Ít nhất ${thuNgay(thap.sale_date)}, ${tienGon(thap.total_vnd)}${troi(thap)}.` });
  }
  const x = d.profit;
  if (x) ds.push({ ma: "lai", toi: "nhin-lai", Hinh: Coins, ten: x.profit_vnd < 0 ? `Lỗ ${tienGon(Math.abs(x.profit_vnd))}` : x.profit_percent === null ? "Chưa có tiền bán để tính lãi" : `Lãi ${x.profit_percent}% tiền bán`,
    phu: x.status === "missing" ? `${x.profit_vnd < 0 ? "Lỗ thật còn nhiều hơn" : "Lãi thật ít hơn số này"}, vì ${x.missing_days} ngày còn thiếu số.` : x.status === "provisional" ? `Tạm tính, vì ${x.provisional_days} ngày có số tạm.` : "Mọi khoản đã đủ số." });
  if (vh) ds.push({ ma: "vh", toi: "vh-vuong", Hinh: Settings, ...vh });
  if (ds.length === 0) return null;
  return <div>
    <h3 className="text-sm font-semibold text-muted-foreground">{ds.length === 3 ? "Ba điều đáng chú ý" : "Đáng chú ý"}</h3>
    <ul className="mt-1 divide-y">{ds.map((o) => <li key={o.ma}><Button type="button" variant="ghost" onClick={() => toi(o.toi)}
      className="h-auto min-h-14 w-full justify-start gap-3 rounded-none px-0 py-2 text-left text-base font-normal whitespace-normal">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-muted"><o.Hinh className="size-4" /></span>
      <span className="min-w-0 flex-1 tabular-nums"><span className="block font-semibold">{o.ten}</span><span className="block text-sm text-muted-foreground">{o.phu}</span></span>
      <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" /></Button></li>)}</ul>
  </div>;
}

const soThang = (ngay: string) => Number(ngay.slice(5, 7));
const troi = (x: NgayKy) => x.weather_codes === null ? ", chưa ghi thời tiết" : x.weather_codes.length === 0 ? "" : `, trời ${x.weather_codes.map((m) => tenThoiTiet[m].toLowerCase()).join(", ")}`;
/** Chiều cao cột chỉ là hình: so với cột cao nhất đang bày. */
const tiLe = (x: number, cao: number) => Math.round(Math.max(0, x) / Math.max(1, cao) * 100);

type Cot = { ma: string; nhan: string; doc: string; day: number; cu: number | null; chu: string } | { ma: string; nhan: string; day: null };
function BieuDoCot({ cot, chon, dangChon, nhan }: { cot: Cot[]; chon: (ma: string) => void; dangChon: string; nhan: string }) {
  return <div role="group" aria-label={nhan} className="grid text-center text-sm tabular-nums" style={{ gridTemplateColumns: `repeat(${cot.length},minmax(0,1fr))` }}>
    {cot.map((c) => c.day === null ? <div key={c.ma} aria-hidden="true" className="flex flex-col justify-end"><span className="border-b border-muted-foreground" /><span className="pt-1">{"\u00a0"}</span><span className="text-muted-foreground">{c.nhan}</span></div>
      : <button key={c.ma} type="button" aria-pressed={c.ma === dangChon} aria-label={c.doc} onClick={() => chon(c.ma)} className={cn("min-w-0 rounded-t-lg aria-pressed:bg-muted", vienNo)}>
        <span aria-hidden="true" className="relative block h-28 border-b border-muted-foreground">
          {c.cu !== null && <span className="absolute bottom-0 left-1/2 w-6 max-w-full -translate-x-1/2 rounded-t-sm bg-foreground/20" style={{ height: `${c.cu}%` }} />}
          <span className="absolute bottom-0 left-1/2 w-3 -translate-x-1/2 rounded-t-sm bg-brand" style={{ height: `${c.day}%` }} />
        </span>
        <span aria-hidden="true" className="block pt-1 font-semibold">{c.chu}</span><span aria-hidden="true" className="block text-muted-foreground">{c.nhan}</span></button>)}
  </div>;
}

const TAT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
function Nhip({ d }: { d: NhinChungKy }) {
  const k = d.period, { cao } = ngayCaoThap(d);
  const [bam, setBam] = useState<string | null>(null);
  if (k.code === "year") return <NhipNam d={d} bam={bam} chon={setBam} />;
  const theoNgay = new Map(d.daily.map((x) => [x.sale_date, x])), cu = new Map(k.previous_comparable ? d.previous_daily.map((x) => [x.sale_date, x]) : []);
  const x = theoNgay.get(bam ?? "") ?? cao;
  if (!x) return null;
  const tuanTruoc = k.code === "week" ? cu.get(congNgay(x.sale_date, -7)) : undefined;
  const doc = <p role="status" className="min-h-12 rounded-lg bg-muted px-2 py-1 text-sm"><b className="text-base">{thuNgay(x.sale_date)}: {tien(x.total_vnd)}</b>, {so(x.order_count)} đơn{troi(x)}.
    {tuanTruoc && tuanTruoc.order_count > 0 && ` ${thuNgay(tuanTruoc.sale_date)} bán ${tien(tuanTruoc.total_vnd)}.`}</p>;
  return <PhanGap id="nhin-nhip" ma="NhipKy" ten="Từng ngày" tom={cao && `Nhiều nhất ${thuNgay(cao.sale_date)}, ${tienGon(cao.total_vnd)}`}>
    <div className="space-y-2 px-3 pb-3 tabular-nums">{doc}
      {k.code === "week" ? <CotTuan d={d} theoNgay={theoNgay} cu={cu} dangChon={x.sale_date} chon={setBam} /> : <LichThang d={d} theoNgay={theoNgay} dangChon={x.sale_date} chon={setBam} />}
      <Link href={duongKy("ngay", x.sale_date)} className={LOP_NUT}>Mở sổ ngày {ngayGon(x.sale_date)}</Link>
    </div>
  </PhanGap>;
}

type Bay = { d: NhinChungKy; theoNgay: Map<string, NgayKy>; dangChon: string; chon: (ma: string) => void };
function CotTuan({ d, theoNgay, cu, dangChon, chon }: Bay & { cu: Map<string, NgayKy> }) {
  const cac = Array.from({ length: 7 }, (_, j) => congNgay(d.period.from, j));
  const caoNhat = Math.max(...d.daily.map((x) => x.total_vnd), ...[...cu.values()].map((x) => x.total_vnd));
  return <>
    <BieuDoCot nhan="Tiền bán từng ngày, chạm một ngày để xem số" dangChon={dangChon} chon={chon} cot={cac.map((s) => {
      const x = theoNgay.get(s), y = cu.get(congNgay(s, -7)), nhan = TAT[thuCua(s)];
      return !x || x.order_count === 0 ? { ma: s, nhan, day: null } : { ma: s, nhan, doc: `${thuNgay(s)}: ${tien(x.total_vnd)}`, chu: soTrieu(x.total_vnd), day: tiLe(x.total_vnd, caoNhat), cu: y ? tiLe(y.total_vnd, caoNhat) : null };
    })} />
    <p className="flex flex-wrap gap-x-4 text-sm text-muted-foreground" aria-hidden="true"><span><i className="mr-1 inline-block size-3 rounded-xs bg-brand" />Kỳ này, triệu đồng</span>
      {cu.size > 0 && <span><i className="mr-1 inline-block size-3 rounded-xs bg-foreground/20" />Tuần trước</span>}</p>
  </>;
}

/** Lịch của tháng: ô càng đậm bán càng nhiều. Ngày trước ngày dùng máy và ngày chưa tới để trống; ngày không có đơn ghi *nghỉ*. */
function LichThang({ d, theoNgay, dangChon, chon }: Bay) {
  const k = d.period, cuoi = Number(k.end.slice(8)), dau = (thuCua(k.from) + 6) % 7;
  const ban = d.daily.filter((x) => x.order_count > 0).map((x) => x.total_vnd), thap = Math.min(...ban), cao = Math.max(...ban);
  const dam = (n: number) => cao === thap ? 50 : tiLe(n - thap, cao - thap);
  return <>
    <div role="group" aria-label="Tiền bán từng ngày trong tháng, chạm một ngày để xem" className="grid grid-cols-7 gap-1 text-center text-sm">
      {[1, 2, 3, 4, 5, 6, 0].map((t) => <span key={t} aria-hidden="true" className="text-muted-foreground">{TAT[t]}</span>)}
      {dau > 0 && <span style={{ gridColumn: `span ${dau}` }} />}
      {Array.from({ length: cuoi }, (_, j) => {
        const s = congNgay(k.from, j), x = theoNgay.get(s), co = x && x.order_count > 0;
        if (!co) return <div key={s} className="min-h-14 rounded-lg border border-dashed py-1 text-muted-foreground"><span className="block">{j + 1}</span>
          {x && k.first_sale_date !== null && s >= k.first_sale_date && <span className="block">{s === k.today ? "chưa bán" : "nghỉ"}</span>}</div>;
        return <button key={s} type="button" aria-pressed={s === dangChon} aria-label={`${thuNgay(s)}: ${tien(x.total_vnd)}`} onClick={() => chon(s)}
          className="min-h-14 min-w-0 rounded-lg py-1 outline-foreground focus-visible:outline-2 aria-pressed:outline-2 aria-pressed:-outline-offset-2"
          style={{ background: `color-mix(in oklab, var(--brand) ${6 + Math.round(dam(x.total_vnd) * 0.44)}%, var(--card))` }}><span aria-hidden="true" className="block">{j + 1}</span><b aria-hidden="true" className="block">{soTrieu(x.total_vnd)}</b></button>;
      })}
    </div>
    <p className="text-sm text-muted-foreground">Số in đậm là triệu đồng. Ô càng đậm bán càng nhiều.</p>
  </>;
}

function NhipNam({ d, bam, chon }: { d: NhinChungKy; bam: string | null; chon: (ma: string) => void }) {
  const co = d.monthly.filter((m) => m.revenue_per_sale_day_vnd !== null), x = co.find((m) => m.month === bam) ?? co[co.length - 1];
  if (!x) return null;
  const cao = Math.max(...co.map((m) => m.revenue_per_sale_day_vnd!)), nam = d.period.from.slice(0, 4);
  return <PhanGap id="nhin-nhip" ma="NhipKy" ten="Từng tháng" tom="Chạm một tháng để xem">
    <div className="space-y-2 px-3 pb-3 tabular-nums">
      <p role="status" className="min-h-12 rounded-lg bg-muted px-2 py-1 text-sm"><b className="text-base">Tháng {soThang(x.month)}: {tien(x.revenue_per_sale_day_vnd!)} một ngày</b>, bán {x.sale_days} ngày, cả tháng {tien(x.total_vnd)}
        {x.profit_vnd !== null && (x.profit_vnd < 0 ? `, lỗ ${tien(Math.abs(x.profit_vnd))}` : x.profit_percent !== null ? `, lãi ${x.profit_percent}%` : "")}{x.profit_status === "missing" ? ", còn thiếu số" : x.profit_status === "provisional" ? ", tạm tính" : ""}.</p>
      <BieuDoCot nhan="Tiền bán trung bình một ngày của từng tháng, chạm một tháng để xem số" dangChon={x.month} chon={chon} cot={Array.from({ length: 12 }, (_, j) => {
        const ma = `${nam}-${String(j + 1).padStart(2, "0")}-01`, m = co.find((y) => y.month === ma), nhan = String(j + 1);
        return !m ? { ma, nhan, day: null } : { ma, nhan, doc: `Tháng ${j + 1}: ${tien(m.revenue_per_sale_day_vnd!)} một ngày`, chu: soTrieu(m.revenue_per_sale_day_vnd!), day: tiLe(m.revenue_per_sale_day_vnd!, cao), cu: null };
      })} />
      <p className="text-sm text-muted-foreground">Tiền bán trung bình một ngày của từng tháng, triệu đồng.</p>
      <Link href={duongKy("thang", x.to)} className={LOP_NUT}>Mở tháng {soThang(x.month)}</Link>
    </div>
  </PhanGap>;
}

type Khoan = LaiKy["items"][number];
const MAU: Record<Khoan["code"], string[]> = { supplies: ["bg-brand"], wages: ["bg-brand/60"], monthly_expenses: ["bg-foreground/80", "bg-foreground/65", "bg-foreground/50"],
  other_expenses: ["bg-foreground/35", "bg-foreground/25"], holiday_bonuses: ["bg-foreground/15"] };
const TEN: Partial<Record<Khoan["code"], string>> = { supplies: "Nguyên liệu", wages: "Tiền công người làm", holiday_bonuses: "Tiền thưởng" };
export const THIEU: Record<LaiKy["missing"][number]["code"], string> = { supplies: "giá hoặc lượng dùng của", wages: "tick công, giờ làm hoặc mức giờ của người làm", monthly_expenses: "hoá đơn của" };
const maKhoan = (x: Khoan) => `${x.code}${x.expense_category_id ?? ""}`;

function TienDiDau({ x, truoc }: { x: LaiKy; truoc: LaiKy | null }) {
  const cu = new Map(truoc?.items.map((k) => [maKhoan(k), k]));
  const dem: Partial<Record<Khoan["code"], number>> = {};
  const cac = x.items.map((k) => { const i = dem[k.code] ?? 0; dem[k.code] = i + 1; const m = MAU[k.code]; return { k, mau: m[Math.min(i, m.length - 1)] }; });
  const lo = x.profit_vnd < 0;
  return <PhanGap id="nhin-lai" ma="TienDiDau" ten="Tiền đi đâu" tom={x.profit_percent === null ? "Chưa có tiền bán để tính" : lo ? `Lỗ ${tienGon(Math.abs(x.profit_vnd))}` : `Còn lại ${x.profit_percent}% tiền bán là lãi`}>
    <div className="space-y-2 px-3 pb-3">
      <div aria-hidden="true" className="flex h-3 gap-px overflow-hidden rounded-full bg-muted">{cac.filter((c) => c.k.amount_vnd).map((c) => <span key={maKhoan(c.k)} className={c.mau} style={{ flex: `${c.k.amount_vnd} 1 0` }} />)}
        {!lo && <span className="bg-success" style={{ flex: `${x.profit_vnd} 1 0` }} />}</div>
      {x.missing.length > 0 && <div role="note" className="text-sm"><b>{lo ? "Lỗ thật còn nhiều hơn số này" : "Lãi này đang cao hơn thật"}</b>, vì có ngày chưa trừ được:
        <ul className="list-disc pl-5">{x.missing.slice(0, 5).map((m) => <li key={m.code + (m.name ?? "")}>{THIEU[m.code]}{m.name && ` ${m.name}`}: {m.days} ngày</li>)}
          {x.missing.length > 5 && <li>và {x.missing.length - 5} thứ khác</li>}</ul></div>}
      <ul aria-label="Mỗi khoản chiếm bao nhiêu phần trăm tiền bán" className="divide-y tabular-nums">
        {cac.map(({ k, mau }) => <Dong key={maKhoan(k)} mau={mau} ten={k.name ?? TEN[k.code] ?? "Khoản khác"} pt={k.revenue_percent}
          phu={[k.amount_vnd === null ? "Chưa tính được" : tien(k.amount_vnd), k.status === "missing" ? "còn thiếu số" : k.status === "provisional" ? "tạm tính" : null, truocDo(cu.get(maKhoan(k))?.revenue_percent)]} />)}
        <Dong mau={lo ? "bg-destructive" : "bg-success"} ten={lo ? "Lỗ" : "Lãi"} phu={[tien(Math.abs(x.profit_vnd)), truoc && truoc.profit_vnd < 0 ? `kỳ trước lỗ ${tien(Math.abs(truoc.profit_vnd))}` : truocDo(truoc?.profit_percent)]} pt={lo ? null : x.profit_percent} />
      </ul>
      <p className="text-sm text-muted-foreground">Phần trăm tính trên tiền bán.</p>
    </div>
  </PhanGap>;
}
/** Bán qua đâu (TKY-25): bốn kênh của backend, thứ tự cố định; kênh không có đơn vẫn có dòng, vì không bán được cũng là một điều đáng biết. */
function QuaDau({ d }: { d: NhinChungKy }) {
  const ban = d.channels.find((k) => k.group_code === "table_session");
  return <PhanGap id="nhin-kenh" ma="BanQuaDau" ten="Bán qua đâu" tom={ban?.percent == null ? "Chưa có tiền bán" : `Tại bàn ${ban.percent}% tiền bán, còn lại là khách mang đi`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <ul aria-label="Bán qua đâu" className="divide-y">{d.channels.map((k) => <li key={k.group_code} className="flex min-h-14 items-center gap-3 py-2">
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><span className="block font-medium">{tenKenh[k.group_code]}</span>
        <span className="block text-sm text-muted-foreground">{k.order_count === 0 ? "Chưa có đơn nào" : [`${so(k.order_count)} đơn`, k.per_order_vnd !== null && `mỗi đơn ${tien(k.per_order_vnd)}`, k.change_percent !== null && doiPhanTram(k.change_percent)].filter(Boolean).join(", ")}</span>
        <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${k.percent ?? 0}%` }} /></span>
      <span className="shrink-0 text-right"><b className="block">{k.percent === null ? "–" : `${k.percent}%`}</b><span className="block text-sm text-muted-foreground">{tienGon(k.total_vnd)}</span></span></li>)}</ul>
    {d.period.previous_comparable && <p className="text-sm text-muted-foreground">Kỳ trước bán {so(d.previous.order_count)} đơn, {tien(d.previous.revenue.total_vnd)}. {d.change.basis === "total" ? "Tăng giảm so với cả kỳ trước." : "Tăng giảm tính theo tiền bán mỗi ngày."}</p>}
  </div></PhanGap>;
}
const truocDo = (pt: number | null | undefined) => pt === null || pt === undefined ? null : `kỳ trước ${pt}%`;
function Dong({ mau, ten, phu, pt }: { mau: string; ten: string; phu: (string | null)[]; pt: number | null }) {
  return <li className="flex min-h-14 items-center gap-3 py-2"><span aria-hidden="true" className={cn("size-3 shrink-0 rounded-xs", mau)} />
    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><span className="block font-medium">{ten}</span><span className="block text-sm text-muted-foreground">{phu.filter(Boolean).join(", ")}</span></span>
    <span className="shrink-0 font-semibold">{pt === null ? "–" : `${pt}%`}</span></li>;
}

/** Ba ô đầu của dải; ô *Sao* là `oSao` của khối khách, ô *Chờ* vào ở TKY-12. */
export function oNhinChung(d: NhinChungKy) {
  const p = d.period.previous_comparable ? d.change.revenue_percent : null, x = d.profit;
  return [
    { ma: "nhin-nhip", ten: "Bán", khoi: "Nhìn chung", ...(d.period.sale_days === 0 ? { so: "–", duoi: "chưa có" } : { so: tienGon(d.current.revenue.total_vnd), duoi: p === null ? `${d.period.sale_days} ngày` : doiPhanTram(p) }) },
    ...(x && d.period.sale_days > 0 ? [{ ma: "nhin-lai", ten: "Lãi", khoi: "Nhìn chung", so: x.profit_vnd < 0 ? "Lỗ" : x.profit_percent === null ? "–" : `${x.profit_percent}%`,
      duoi: x.status === "missing" ? "thiếu số" : x.status === "provisional" ? "tạm tính" : "tiền bán", can: x.profit_vnd < 0 }] : []),
    ...(d.current.orders_per_sale_day !== null ? [{ ma: "nhin", ten: "Đơn", khoi: "Nhìn chung", so: so(d.current.orders_per_sale_day), duoi: "một ngày" }] : []),
  ];
}
