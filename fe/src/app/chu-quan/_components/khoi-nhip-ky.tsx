"use client";
// TKY-06 (ADR-186 điểm 6): khối *Thời tiết, thứ và giờ*, theo hàm `kTroi` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Phần trăm, trung bình, thứ và giờ đông nhất đều là số backend; màn chỉ so chiều dài thanh và độ đậm của ô.

import { cn } from "cn";

import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { tenThoiTiet } from "./du-lieu-hom-nay";
import { doiPhanTram, ngayGon, tienGon, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so, dinhDangTien as tien } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo } from "./khoi-ngay";

type NhipKy = components["schemas"]["OwnerPeriodRhythm"];
const THU = ["thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy", "Chủ nhật"], TAT = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const thu = (w: number) => THU[w - 1], hoa = (s: string) => s[0].toUpperCase() + s.slice(1);
const phu = "text-sm text-muted-foreground";
const nen = (d: NhipKy) => d.period.code === "week" ? `${d.sample.sale_days} ngày bán từ ${ngayGon(d.sample.from)} tới ${ngayGon(d.sample.to)}` : `${d.sample.sale_days} ngày bán trong kỳ`;
const Thanh = ({ x, cao }: { x: number; cao: number }) => <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${Math.round(Math.max(0, x) * 100 / Math.max(1, cao))}%` }} />;

function tom(d: NhipKy) {
  const mua = d.weather.find((w) => w.code === "mua")?.revenue_percent ?? null, dong = d.busiest_weekday;
  return [mua !== null && (mua === 0 ? "Ngày mưa bán như thường" : `Ngày mưa bán ${mua < 0 ? "ít" : "nhiều"} hơn ${Math.abs(mua)}%`), dong !== null && `đông nhất ${thu(dong)}`,
    mua === null && d.peak_from && d.peak_to && `giờ đông từ ${d.peak_from} tới ${d.peak_to}`].filter(Boolean).map((s, i) => i === 0 ? hoa(s as string) : s).join(", ") || "Chưa có ngày nào bán xong để tính";
}

export function KhoiNhipKy({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useCuaKy<NhipKy>("rhythm", period, ngay, (api, query) => api.GET("/owner-periods/rhythm", { params: { query } }));
  return <KhoiKy ma="tt" cn="ThoiTietThuGio" ten="Thời tiết, thứ và giờ" chuKhoi="thời tiết, thứ và giờ" q={q} ngay={ngay} tom={tom} coSo={(d) => d.period.sale_days > 0 || d.sample.sale_days > 0}>
    {(d) => d.sample.sale_days === 0 ? <p className="p-3">Chưa có ngày nào bán xong để tính. Hôm nay được tính từ 11:00.</p> : <><TheoTroi d={d} /><TheoThu d={d} /><TheoGio d={d} /></>}
  </KhoiKy>;
}

function TheoTroi({ d }: { d: NhipKy }) {
  const cao = Math.max(...d.weather.map((w) => w.revenue_per_day_vnd ?? 0)), chuaGhi = d.sample.days_without_weather;
  const mua = d.weather.find((w) => w.code === "mua");
  return <PhanGap id="tt-troi" ma="TheoTroi" ten="Thời tiết ảnh hưởng thế nào" tom={`Tính trên ${nen(d)}`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    {mua && mua.revenue_percent !== null && <p>Ngày mưa tiền bán {doiPhanTram(mua.revenue_percent)}{mua.delivery_percent !== null && `, đơn giao ${doiPhanTram(mua.delivery_percent)}`}.</p>}
    {d.weather.length === 0 ? <p>Chưa có ngày bán nào được ghi thời tiết.</p> : <ul aria-label="Tiền bán theo thời tiết" className="divide-y">{d.weather.map((w) => {
      const du = w.revenue_per_day_vnd !== null && w.revenue_percent !== null;
      return <DongSo key={w.code} ten={tenThoiTiet[w.code]} phu={du ? <>{w.days} ngày, mỗi ngày bán {tien(w.revenue_per_day_vnd!)}<Thanh x={w.revenue_per_day_vnd!} cao={cao} /></> : `Mới có ${w.days} ngày, chưa đủ để nói`}
        so={du ? <b>{w.revenue_percent === 0 ? "như thường" : `${w.revenue_percent! > 0 ? "+" : "−"}${Math.abs(w.revenue_percent!)}%`}</b> : undefined} />; })}</ul>}
    <p className={phu}>So với những ngày cùng thứ trong tuần. Một ngày có thể vừa mưa vừa rét. Từ {d.sample.min_weather_days} ngày trở lên mới so.{chuaGhi > 0 && ` ${chuaGhi} ngày chưa ai ghi thời tiết.`}</p>
  </div></PhanGap>;
}

function TheoThu({ d }: { d: NhipKy }) {
  const ds = d.weekdays.filter((w) => w.revenue_per_day_vnd !== null), cao = Math.max(...ds.map((w) => w.revenue_per_day_vnd!)), nhat = ds.find((w) => w.weekday === d.busiest_weekday);
  return <PhanGap id="tt-thu" ma="TheoThu" ten="Thứ nào đông" tom={nhat && `${hoa(thu(nhat.weekday))} bán ${tienGon(nhat.revenue_per_day_vnd!)} một ngày`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <ul aria-label="Tiền bán trung bình theo thứ" className="divide-y">{ds.map((w) => <DongSo key={w.weekday} ten={hoa(thu(w.weekday))} phu={<>{w.days} ngày<Thanh x={w.revenue_per_day_vnd!} cao={cao} /></>} so={<b>{tien(w.revenue_per_day_vnd!)}</b>} />)}</ul>
    <p className={phu}>Trung bình một ngày, trên {nen(d)}.</p>
  </div></PhanGap>;
}

/** Lưới là bảng thật: ô nào cũng có số, màu chỉ thêm vào. */
function TheoGio({ d }: { d: NhipKy }) {
  const ds = d.weekdays.filter((w) => w.orders.length > 0), cao = Math.max(1, ...ds.flatMap((w) => w.orders)), o = d.busiest_slot;
  return <PhanGap id="tt-gio" ma="TheoGio" ten="Giờ nào đông" tom={o ? `Đỉnh là ${thu(o.weekday)} ${o.start}, ${so(o.orders)} đơn nửa giờ` : "Chưa có đơn nào trong giờ bán"}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <table className="w-full table-fixed border-separate border-spacing-0.5 text-center text-sm">
      <caption className="sr-only">Số đơn trung bình mỗi nửa giờ theo thứ</caption>
      <thead><tr><th scope="col" className="w-7"><span className="sr-only">Thứ</span></th>{d.slot_starts.map((s) => <th key={s} scope="col" className="font-normal text-muted-foreground">
        <span className="sr-only">{s}</span>{s.endsWith(":00") && <span aria-hidden="true">{Number(s.slice(0, 2))}h</span>}</th>)}</tr></thead>
      <tbody>{ds.map((w) => <tr key={w.weekday}><th scope="row" className="text-left font-semibold"><abbr title={hoa(thu(w.weekday))} className="no-underline">{TAT[w.weekday - 1]}</abbr></th>
        {w.orders.map((n, i) => <td key={d.slot_starts[i]} className={cn("rounded-sm py-1.5", o?.weekday === w.weekday && o.start === d.slot_starts[i] && "font-bold outline-2 -outline-offset-2 outline-foreground")}
          style={{ backgroundColor: `color-mix(in oklab, var(--brand) ${Math.round(n * 45 / cao)}%, transparent)` }}>{so(n)}</td>)}</tr>)}</tbody>
    </table>
    <p className={phu}>Số đơn trung bình mỗi nửa giờ, trên {nen(d)}.{d.peak_from && d.peak_to && ` Đông nhất từ ${d.peak_from} tới ${d.peak_to}, lúc ấy cần đủ người.`}{d.quiet_from && ` Từ ${d.quiet_from} vắng, hợp để dọn và chuẩn bị ngày mai.`}</p>
  </div></PhanGap>;
}
