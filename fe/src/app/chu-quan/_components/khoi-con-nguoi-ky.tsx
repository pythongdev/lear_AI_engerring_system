"use client";
// TKY-22 (ADR-187 điểm 8): khối *Con người* của tuần, tháng, năm, theo hàm `kNguoi` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Bản mẫu bày giờ và tiền của từng vai; quán mỗi vai một người nên đó là bày lương từng người. ADR-187 chỉ cho số của cả quán và số người của mỗi trạm.

import Link from "next/link";

import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { doiPhanTram, ngayGon, tienGon, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so, dinhDangTien as tien } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo, NhanKhoi } from "./khoi-ngay";
import { SoNguoiTungNgay } from "./khoi-nguoi-lam-ky";
import { TEN_TRAM } from "./nhan-vien-tram";

type K = components["schemas"];
type ConNguoi = K["OwnerPeriodPeople"];
const THU = ["thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy", "Chủ nhật"], thu = (w: number) => THU[w - 1], hoa = (s: string) => s[0].toUpperCase() + s.slice(1);
const phu = "text-sm text-muted-foreground", link = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4", than = "space-y-2 px-3 pb-3 tabular-nums";
const NHAN_VIEN = "/chu-quan/nhan-vien";
export const gioLam = (phut: number) => { const g = Math.floor(phut / 60), p = phut % 60; return [g > 0 && `${so(g)} giờ`, (p > 0 || g === 0) && `${p} phút`].filter(Boolean).join(" "); };

// Ô nào cũng thiếu giờ thì tổng 0 phút là chưa biết, không phải không ai làm.
const coGio = (l: ConNguoi["current"] | null): l is ConNguoi["current"] => l !== null && l.cells > l.uncounted_cells;

function tom(d: ConNguoi) {
  const { work_minutes: m, wages: w } = d.current;
  if (d.current.cells === 0) return "Chưa có ô công nào";
  return `${coGio(d.current) ? `${gioLam(m)} công` : "Chưa biết giờ công"}${w && w.amount_vnd !== null ? `, ${w.status === "missing" ? "mới tính được" : "hết"} ${tienGon(w.amount_vnd)}${w.revenue_percent === null ? "" : `, bằng ${so(w.revenue_percent)}% tiền bán`}` : ", chưa tính được tiền công"}`;
}

export const useConNguoiKy = (period: MaKyDai, ngay: string | undefined) =>
  useCuaKy<ConNguoi>("people", period, ngay, (api, query) => api.GET("/owner-periods/people", { params: { query } }));

export function KhoiConNguoiKy({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useConNguoiKy(period, ngay);
  return <KhoiKy ma="nk" cn="ConNguoiKy" ten="Con người" chuKhoi="giờ công và người làm" q={q} ngay={ngay} tom={tom}
    nhan={(d) => d.current.uncounted_cells > 0 && <NhanKhoi kieu="info">Thiếu {so(d.current.uncounted_cells)} ô giờ</NhanKhoi>} luon={(d) => <SoNguoiTungNgay ky={d.period} />}>
    {(d) => <><GioVaTien d={d} /><MotGioCong d={d} /><DenVaNghi d={d} /><AiThayDuocAi d={d} /><ViecVaDanhGia d={d} /></>}
  </KhoiKy>;
}

function GioVaTien({ d }: { d: ConNguoi }) {
  const n = d.current, w = n.wages, cu = d.previous;
  return <PhanGap id="nk-cong" ma="GioVaTienCong" ten="Giờ công và tiền công" tom={n.cells === 0 ? "Chưa có ô công nào" : `${so(n.cells)} ngày công`}><div className={than}>
    {n.cells === 0 ? <p>Kỳ này chưa tick công cho ai. <Link href={NHAN_VIEN} className={link}>Mở Nhân viên để tick</Link></p> : <ul aria-label="Giờ công và tiền công" className="divide-y">
      <DongSo ten="Giờ công của cả quán" phu={coGio(cu) ? `Kỳ trước ${gioLam(cu.work_minutes)}` : undefined} so={coGio(n) ? <b>{gioLam(n.work_minutes)}</b> : <span className={phu}>Chưa biết</span>} />
      <DongSo ten="Tiền công" so={w && w.amount_vnd !== null ? <b>{tien(w.amount_vnd)}</b> : <span className={phu}>Chưa tính được</span>}
        phu={w && w.status !== "final" ? (w.status === "missing" ? w.amount_vnd === null ? "Còn thiếu tick công, giờ hoặc mức mỗi giờ" : "Mới tính được ngần này, còn ngày thiếu tick công, giờ hoặc mức mỗi giờ" : "Tạm tính, còn ngày chưa điền số chính thức") : undefined} />
      {coGio(n) && (n.timed_cells > 0 || n.overtime_minutes > 0) && <DongSo ten="Ở lại sau giờ hẹn về" phu="Đã nằm trong giờ công" so={<b>{gioLam(n.overtime_minutes)}</b>} />}
    </ul>}
    {n.uncounted_cells > 0 && <p>{so(n.uncounted_cells)} ô công thiếu giờ đến hoặc giờ về nên chưa vào tổng. <Link href={NHAN_VIEN} className={link}>Mở Nhân viên để ghi</Link></p>}
    {n.provisional_cells > 0 && <p className={phu}>{so(n.provisional_cells)} ô chưa ghi giờ về, tạm tính tới giờ hẹn về.</p>}
    <p className={phu}>Tiền công là đúng số đã trừ trong lãi của kỳ. Không gồm giờ làm của bạn.</p>
  </div></PhanGap>;
}

function MotGioCong({ d }: { d: ConNguoi }) {
  const n = d.current, r = d.rhythm, ds = r.weekdays.filter((x) => x.revenue_per_hour_vnd !== null), cao = Math.max(1, ...ds.map((x) => x.revenue_per_hour_vnd!)), v = n.revenue_per_hour_vnd;
  return <PhanGap id="nk-suat" ma="MotGioCong" ten="Một giờ công bán được bao nhiêu" tom={v === null ? "Chưa tính được" : `${tien(v)}${d.revenue_per_hour_percent === null ? "" : `, ${doiPhanTram(d.revenue_per_hour_percent)}`}`}><div className={than}>
    {ds.length === 0 ? <p>Chưa có ngày bán nào đủ giờ của mọi người để chia.</p> : <><ul aria-label="Tiền bán mỗi giờ công theo thứ" className="divide-y">{ds.map((x) => <DongSo key={x.weekday} ten={hoa(thu(x.weekday))}
      phu={<>{so(x.days)} ngày<span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${Math.round(Math.max(0, x.revenue_per_hour_vnd!) * 100 / cao)}%` }} /></>} so={<b>{tien(x.revenue_per_hour_vnd!)}</b>} />)}</ul>
      <p>{r.status === "uneven" && r.heavy_weekday !== null && r.light_weekday !== null && r.gap_percent !== null
        ? `${hoa(thu(r.heavy_weekday))} mỗi giờ công gánh nhiều hơn ${thu(r.light_weekday)} ${so(r.gap_percent)}%. Thêm người thì thêm vào hôm ấy trước.`
        : r.status === "even" ? "Các thứ nặng gần như nhau, chưa cần xếp lại lịch." : `Mỗi thứ cần ít nhất ${so(d.rules.min_weekday_days)} ngày mới so được với nhau.`}</p></>}
    <p className={phu}>Tiền bán chia cho giờ làm của cả quán, không chấm riêng ai.{r.from <= r.to && ` Theo thứ thì tính từ ${ngayGon(r.from)} tới ${ngayGon(r.to)}.`}
      {n.uncounted_days > 0 && ` Kỳ này ${so(n.uncounted_days)} ngày bán còn thiếu giờ công nên đứng ngoài.`}</p>
  </div></PhanGap>;
}

function DenVaNghi({ d }: { d: ConNguoi }) {
  const n = d.current, l = d.leave, cu = d.previous;
  return <PhanGap id="nk-den" ma="DenVaNghi" ten="Đến muộn và nghỉ" tom={`${so(l.notice_days)} ngày có người báo nghỉ, ${n.timed_cells === 0 ? "chưa biết ai đến muộn" : `${so(n.late_cells)} lần đến muộn`}`}><div className={than}>
    <ul aria-label="Đến muộn và nghỉ" className="divide-y">
      <DongSo ten="Báo nghỉ trước" phu={l.notices > 0 ? `${so(l.notices)} lần báo` : undefined} so={<b>{so(l.notice_days)} ngày</b>} />
      <DongSo ten={`Đến muộn từ ${so(d.rules.late_minutes)} phút`} so={n.timed_cells === 0 ? <span className={phu}>Chưa đo được</span> : <b>{so(n.late_cells)} lần</b>}
        phu={n.timed_cells === 0 ? "Cần có giờ hẹn đến và giờ thực đến" : `Trong ${so(n.timed_cells)} lần có giờ hẹn${cu && cu.timed_cells > 0 ? `. Kỳ trước ${so(cu.late_cells)} trong ${so(cu.timed_cells)} lần` : ""}`} />
    </ul>
    {l.no_break_people !== null && l.no_break_people > 0 && <p><b>{so(l.no_break_people)} người không nghỉ ngày bán nào trong kỳ.</b> Mệt quá thì người ta bỏ việc, nên xếp ngày nghỉ luân phiên.</p>}
    <p className={phu}>Nghỉ mà không báo trước thì máy chưa có chỗ ghi.</p>
  </div></PhanGap>;
}

function AiThayDuocAi({ d }: { d: ConNguoi }) {
  const s = d.stations;
  return <PhanGap id="nk-thay" ma="AiThayDuocAi" ten="Ai thay được ai" tom={!s.recorded ? "Chưa có số" : s.thin_stations === 0 ? "Việc nào cũng có hai người trở lên làm được" : `${so(s.thin_stations)} trên ${so(s.items.length)} việc chưa đủ hai người làm được`}><div className={than}>
    {!s.recorded ? <p>Chưa tick ai làm được việc gì nên chưa nói được.</p> : <><ul aria-label="Số người làm được mỗi việc" className="divide-y">{s.items.map((x) => <DongSo key={x.station_code} ten={TEN_TRAM[x.station_code]}
      phu={x.people === 0 ? "Chưa tick ai" : x.people === 1 ? "Người này nghỉ thì chưa có ai thay" : undefined} so={<b>{so(x.people)} người</b>} />)}</ul>
      <p className={phu}>Đếm theo sổ bạn đang tick, không theo kỳ. Người đã thôi làm thì bỏ tick. Mỗi việc nên có ít nhất hai người.</p></>}
    <p><Link href={NHAN_VIEN} className={link}>Mở Nhân viên để tick ai làm được việc gì</Link></p>
  </div></PhanGap>;
}

function ViecVaDanhGia({ d }: { d: ConNguoi }) {
  const v = d.tasks, r = d.reviews, khong = r.good === 0 && r.ok === 0 && r.needs_work === 0;
  return <PhanGap id="nk-viec" ma="ViecVaDanhGia" ten="Việc giao và đánh giá" tom={v.assigned === 0 ? "Kỳ này không giao việc nào" : `Xong ${so(v.done)} trên ${so(v.assigned)} việc đã giao`}><div className={than}>
    <ul aria-label="Việc giao và đánh giá" className="divide-y">
      <DongSo ten="Việc giao đã xong" phu={v.assigned === 0 ? "Kỳ này không giao việc nào" : `${so(v.done)} trên ${so(v.assigned)} việc giao trong kỳ`} so={v.done_percent === null ? undefined : <b>{so(v.done_percent)}%</b>} />
      <DongSo ten="Bạn đánh giá người làm" phu={khong ? "Kỳ này chưa ghi lần nào" : `Tốt ${so(r.good)}, Đạt ${so(r.ok)}, Cần cố gắng ${so(r.needs_work)}`} />
    </ul>
    <p className={phu}>Chỉ bạn thấy phần này. Máy chỉ đếm, không chấm điểm ai.</p>
  </div></PhanGap>;
}
