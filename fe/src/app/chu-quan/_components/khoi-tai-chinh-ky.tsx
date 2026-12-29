"use client";
// TKY-23 (ADR-187 điểm 1, 2): khối *Tài chính* của tuần, tháng, năm, theo hàm `kTaiChinh` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Mọi số do backend trả. Riêng phần *Thử đổi một thứ* tính ở `thu-doi-mot-thu.ts`.

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { ngayGon, thuNgay, tienGon, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so, dinhDangTien as tien } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo, NhanKhoi } from "./khoi-ngay";
import { batThang, KHONG_DOI, thuDoi, type Doi, type HeSo } from "./thu-doi-mot-thu";

type K = components["schemas"];
type TaiChinh = K["OwnerPeriodFinance"];
const phu = "text-sm text-muted-foreground", link = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4", than = "space-y-2 px-3 pb-3 tabular-nums";
const KHOAN_CHI = "/chu-quan/khoan-chi", KY: Record<MaKyDai, string> = { week: "tuần", month: "tháng", year: "năm" };
const chuTien = (n: number) => n < 0 ? `−${tien(-n)}` : tien(n), coDau = (n: number) => n > 0 ? `+${tien(n)}` : chuTien(n), gon = (n: number) => n < 0 ? `lỗ ${tienGon(-n)}` : `lãi ${tienGon(n)}`;
const nghin = (n: number) => Math.round(n / 1000) * 1000, thang = (m: string) => `Tháng ${Number(m.slice(5, 7))}`;
/** Thanh vẽ độ lớn của `so` so với `tren`; chỉ là hình. */
const Thanh = ({ so: n, tren = 100 }: { so: number; tren?: number }) => <span aria-hidden="true" className="mt-1 block h-1.5 rounded-full bg-brand" style={{ width: `${Math.max(0, Math.min(100, Math.round(n * 100 / tren)))}%` }} />;

/** Số còn thiếu thì lãi đang cao hơn thật (ADR-182 điểm 12), nên mọi phần dựa vào lãi đều phải nói. */
function ChuaDu({ status, cau }: { status: string; cau: string }) {
  return status === "missing" ? <p>Còn khoản chưa ghi nên {cau}. <Link href="#nhin-lai" className={link}>Xem còn thiếu gì</Link></p>
    : status === "provisional" ? <p className={phu}>Có khoản đang tạm tính, số còn thay đổi.</p> : null;
}

const cauLai = (lai: number) => lai < 0 ? "lỗ thật còn nhiều hơn số này" : "lãi thật ít hơn số này";
const banDuoiVon = (d: TaiChinh) => d.break_even_status === "below_supplies";
const DUOI_VON = "Tiền bán chưa đủ trả tiền nguyên liệu";
function tom(d: TaiChinh) {
  const h = d.break_even;
  if (h) return `Bán ${tienGon(nghin(h.per_day_vnd))} một ngày là hoà vốn, đang bán ${tienGon(nghin(h.sold_per_day_vnd))}`;
  return banDuoiVon(d) ? DUOI_VON : "Chưa đủ số để nói bán bao nhiêu thì hoà vốn";
}

export const useTaiChinhKy = (period: MaKyDai, ngay: string | undefined) =>
  useCuaKy<TaiChinh>("finance", period, ngay, (api, query) => api.GET("/owner-periods/finance", { params: { query } }));

export function KhoiTaiChinhKy({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useTaiChinhKy(period, ngay);
  return <KhoiKy ma="tc" cn="TaiChinhKy" ten="Tài chính" chuKhoi="phần tài chính" q={q} ngay={ngay} tom={tom}
    nhan={(d) => d.profit?.profit_percent != null && <NhanKhoi kieu="info">{d.profit.profit_vnd < 0 ? "Đang lỗ" : d.profit.status === "missing" ? "Còn thiếu số" : `Lãi ${so(d.profit.profit_percent)}%`}</NhanKhoi>}>
    {(d) => <><HoaVon d={d} /><HaiKhoan d={d} /><LenXuong d={d} /><ThanhTien d={d} /><HetKy d={d} />{d.what_if && <ThuDoi key={`${d.period.code} ${d.period.from}`} h={d.what_if} ngayThang={d.rules.month_days} />}</>}
  </KhoiKy>;
}

function HoaVon({ d }: { d: TaiChinh }) {
  const h = d.break_even;
  return <PhanGap id="tc-hv" ma="HoaVon" ten="Bán bao nhiêu thì hoà vốn" tom={h ? `${tien(nghin(h.per_day_vnd))} một ngày, khoảng ${so(h.orders_per_day)} đơn` : banDuoiVon(d) ? DUOI_VON : "Chưa đủ số"}><div className={than}>
    {!h ? banDuoiVon(d) ? <p>{DUOI_VON}, nên bán thêm bao nhiêu cũng chưa hoà vốn. Nếu thấy lạ, xem lại khoản mua nguyên liệu. <Link href={KHOAN_CHI} className={link}>Mở Khoản chi</Link></p> : <p>Cần nguyên liệu và tiền công có số ở ít nhất {so(d.rules.min_cost_days_percent)}% ngày bán đã xong mới tính được. Ghi thiếu mà vẫn tính thì mức hoà vốn thấp hơn thật. <Link href={KHOAN_CHI} className={link}>Mở Khoản chi để ghi</Link></p> : <>
      <ul aria-label="Mức hoà vốn" className="divide-y">
        <DongSo ten="Bán chừng này là hoà vốn" phu={`Một ngày, khoảng ${so(h.orders_per_day)} đơn`} so={<b>{tien(nghin(h.per_day_vnd))}</b>} />
        <DongSo ten="Bán hay không vẫn phải chi" phu="Mọi khoản trừ nguyên liệu, tính cho một ngày bán" so={<b>{tien(nghin(h.fixed_per_day_vnd))}</b>} />
        <DongSo ten="Bán 100.000 đ, trừ nguyên liệu" phu="Phần này để trả các khoản trên, dư ra mới là lãi" so={<b>còn {tien(h.kept_percent * 1000)}</b>} />
        <DongSo ten="Thường đủ hoà vốn trước" phu={h.reached_by ? "Từ giờ ấy trở đi mới là lãi" : undefined} so={h.reached_by ? <b>{h.reached_by}</b> : <span className={phu}>Cả ngày chưa đủ</span>} />
        <DongSo ten="Ngày bán ít nhất" phu={`${thuNgay(h.lowest_day.sale_date)}, bán ${tien(h.lowest_day.revenue_vnd)}`} so={<b>{so(h.lowest_day.break_even_percent)}% mức hoà vốn</b>} />
      </ul>
      <ChuaDu status={h.status} cau="mức hoà vốn thật cao hơn số này" />
      <p className={phu}>Tính từ {so(h.sale_days)} ngày bán, {ngayGon(h.from)} tới {ngayGon(h.to)}. Chưa tính đồ hỏng phải thay và thuế.</p></>}
  </div></PhanGap>;
}

function HaiKhoan({ d }: { d: TaiChinh }) {
  const c = d.costs, thieu = c?.supplies.status === "missing" || c?.wages.status === "missing";
  const dong = (ten: string, x: K["OwnerPeriodHeavyCost"]) => <DongSo ten={ten} phu={<>{x.amount_vnd === null ? "Chưa tính được" : tienGon(x.amount_vnd)}{x.previous_percent !== null && `. Kỳ trước ${so(x.previous_percent)}%`}{x.status === "missing" && x.amount_vnd !== null && ". Còn ngày thiếu số"}
    {x.revenue_percent !== null && <Thanh so={x.revenue_percent} />}</>} so={x.revenue_percent === null ? <span className={phu}>Chưa có số</span> : <b>{so(x.revenue_percent)}%</b>} />;
  return <PhanGap id="tc-chi" ma="HaiKhoanNang" ten="Hai khoản nặng nhất" tom={c?.both_percent != null ? `Nguyên liệu và tiền công lấy ${so(c.both_percent)}% tiền bán${thieu ? ", còn ngày thiếu số" : ""}` : "Chưa đủ số"}><div className={than}>
    {!c ? <p>Chưa có số nào.</p> : <><ul aria-label="Hai khoản nặng nhất" className="divide-y">{dong("Nguyên liệu đã dùng", c.supplies)}{dong("Tiền công người làm", c.wages)}</ul>
      {c.monthly.length > 0 && <><p className="font-semibold">Cộng hai khoản, từng tháng</p><ul aria-label="Hai khoản theo tháng" className="divide-y">{c.monthly.map((m) => <DongSo key={m.month} ten={thang(m.month)} phu={m.revenue_percent === null ? undefined : <Thanh so={m.revenue_percent} />}
        so={m.revenue_percent === null ? <span className={phu}>Chưa có số</span> : <b>{so(m.revenue_percent)}%</b>} />)}</ul>{c.heaviest_month && c.monthly.length > 1 && <p className={phu}>Nặng nhất {thang(c.heaviest_month).toLowerCase()}.</p>}</>}
      {c.one_percent_month_vnd !== null && <p className={phu}>Cứ thêm 1% là mỗi tháng lãi bớt khoảng {tien(nghin(c.one_percent_month_vnd))}.</p>}</>}
  </div></PhanGap>;
}

function LenXuong({ d }: { d: TaiChinh }) {
  const p = d.pace, cao = p.items.find((x) => x.from === p.best_from), thap = p.items.find((x) => x.from === p.worst_from), lonNhat = Math.max(1, ...p.items.map((x) => x.profit_per_day_vnd));
  const ten = (x: K["OwnerPeriodPaceItem"]) => p.unit === "day" ? thuNgay(x.from) : p.unit === "month" ? thang(x.from) : x.from === x.to ? `Ngày ${ngayGon(x.from)}` : `${ngayGon(x.from)} tới ${ngayGon(x.to)}`;
  return <PhanGap id="tc-nhip" ma="LaiTheoNhip" ten="Lãi lên xuống ra sao" tom={cao ? `${cao.profit_per_day_vnd < 0 ? "Lỗ ít nhất" : "Lãi cao nhất"}: ${ten(cao)}` : p.items.length ? `Mỗi ngày ${gon(p.items[0].profit_per_day_vnd)}` : "Chưa có ngày bán nào xong"}><div className={than}>
    {p.items.length === 0 ? <p>Hết giờ bán hôm nay mới có số đầu tiên.</p> : <><ul aria-label="Lãi theo nhịp" className="divide-y">{p.items.map((x) => <DongSo key={x.from} ten={ten(x)}
      phu={<>{p.unit !== "day" && `${so(x.sale_days)} ngày, `}{p.unit === "day" ? "Bán" : "bán"} {tienGon(x.revenue_vnd)}{x.profit_percent !== null && `, ${x.profit_vnd < 0 ? "lỗ" : "lãi"} ${so(Math.abs(x.profit_percent))}%`}{x.status === "missing" && ", còn thiếu số"}<Thanh so={x.profit_per_day_vnd} tren={lonNhat} /></>}
      so={<b>{chuTien(nghin(x.profit_per_day_vnd))}{p.unit !== "day" && <span className={`block ${phu} font-normal`}>một ngày</span>}</b>} />)}</ul>
      <p>{p.loss_days > 0 ? `${so(p.loss_days)} ngày bị lỗ.` : p.items.some((x) => x.status === "missing") ? "Chưa thấy ngày nào lỗ, nhưng còn ngày thiếu số nên chưa chắc." : "Không ngày bán nào bị lỗ."}{thap && ` Kém nhất: ${ten(thap)}.`}</p></>}
  </div></PhanGap>;
}

const BUOC: Record<K["OwnerPeriodCashStep"]["code"], [string, string]> = {
  owner_wage: ["Công của bạn", "Sổ đã trừ, nhưng tiền vẫn trong tay bạn"], supplies_unused: ["Nguyên liệu mua so với đã dùng", "Mua nhiều hơn dùng thì tiền nằm ở hàng còn lại"],
  monthly_bills: ["Khoản trả theo tháng", "Sổ chia đều từng ngày, tiền thì trả một lần"], other_spread: ["Khoản chi chia nhiều ngày", "Sổ tính dần, tiền đã trả ngay"], bonus_spread: ["Thưởng chia nhiều ngày", "Sổ tính dần, tiền đã trả ngay"],
  bought_on_credit: ["Mua nợ mối", "Đã nhận hàng, chưa trả tiền"], suppliers_paid: ["Trả nợ mối", "Tiền của lần mua trước"], customer_debt: ["Khách nợ và trả nợ", "Nợ mới thì trừ, thu nợ cũ thì cộng"],
  prepayments: ["Khách trả trước", "Đã nhận tiền, chưa giao món"], advances_ahead: ["Tạm ứng vượt tiền công", "Đưa trước cho kỳ sau"],
};
const NOI: Record<K["OwnerPeriodCashPlace"]["code"], [string, string]> = { cash: ["Tiền mặt", "Khách đưa, trừ khoản trả từ két"], bank: ["Vào tài khoản ngân hàng", "Khách chuyển khoản"], own_money: ["Bạn bỏ tiền riêng ra trả", "Hàng, tiền công và các khoản không trả từ két"] };

function ThanhTien({ d }: { d: TaiChinh }) {
  const c = d.cash;
  return <PhanGap id="tc-dong" ma="LaiThanhTien" ten="Lãi có thành tiền trong tay không" tom={c ? `${c.profit_vnd < 0 ? "Lỗ" : "Lãi"} ${tienGon(Math.abs(c.profit_vnd))}, tiền ${c.increase_vnd < 0 ? "giảm" : "tăng"} thật ${tienGon(Math.abs(c.increase_vnd))}${c.status === "missing" ? ", còn khoản chưa ghi" : ""}` : "Chưa có số"}><div className={than}>
    {!c ? <p>Chưa có số nào.</p> : <><ul aria-label="Từ lãi tới tiền" className="divide-y"><DongSo ten="Lãi trên sổ" so={<b>{chuTien(c.profit_vnd)}</b>} />
      {c.steps.filter((x) => x.amount_vnd !== 0).map((x) => <DongSo key={x.code} ten={BUOC[x.code][0]} phu={BUOC[x.code][1]} so={coDau(x.amount_vnd)} />)}
      <DongSo ten={<b>{c.increase_vnd < 0 ? "Tiền giảm thật" : "Tiền tăng thật"}</b>} so={<b>{tien(Math.abs(c.increase_vnd))}</b>} /></ul>
      <p className="font-semibold">Số tiền ấy nằm ở đâu</p><ul aria-label="Tiền nằm ở đâu" className="divide-y">{c.places.map((x) => <DongSo key={x.code} ten={NOI[x.code][0]} phu={NOI[x.code][1]} so={coDau(x.amount_vnd)} />)}</ul>
      <ChuaDu status={c.status} cau={cauLai(c.profit_vnd)} />
      <p className={phu}>Máy chưa ghi lúc trả công, nên coi như công của kỳ đã trả đủ. Máy cũng chưa theo tiền sau khi mang về nhà.</p>
      {!d.has_owner_wage && <p>Nếu bạn ghi công của mình ở Khoản chi thì đánh dấu mục ấy là <b>Công của tôi</b>, để máy không coi nó là tiền đã đưa cho ai. <Link href={KHOAN_CHI} className={link}>Mở Khoản chi</Link></p>}</>}
  </div></PhanGap>;
}

function HetKy({ d }: { d: TaiChinh }) {
  const f = d.forecast, ky = KY[d.period.code], t = f.whole_previous;
  if (f.status !== "estimated" || f.revenue_vnd === null || f.remaining_vnd === null || f.per_day_vnd === null || f.profit_vnd === null) return null;
  return <PhanGap id="tc-du" ma="DuKienHetKy" ten={`Hết ${ky} được bao nhiêu`} tom={`Khoảng ${tienGon(nghin(f.revenue_vnd))}, ${f.profit_status === "missing" && f.profit_vnd >= 0 ? "chưa đủ số để nói lãi" : gon(nghin(f.profit_vnd))}`}><div className={than}>
    <ul aria-label="Dự kiến hết kỳ" className="divide-y"><DongSo ten="Đã bán" phu={`${so(f.sold_days)} ngày, tới ${ngayGon(f.sold_to)}`} so={<b>{tien(f.sold_vnd)}</b>} />
      <DongSo ten="Còn lại" phu={`${so(f.remaining_days)} ngày bán, mỗi ngày khoảng ${tien(nghin(f.per_day_vnd))}`} so={<b>khoảng {tienGon(nghin(f.remaining_vnd))}</b>} />
      {t && <DongSo ten={`Cả ${ky} trước`} phu={`${so(t.sale_days)} ngày bán`} so={<b>{tien(t.revenue_vnd)}</b>} />}</ul>
    {t && <p>{t.needed_per_day_vnd === null ? `Đã vượt cả ${ky} trước.` : t.status === "on_pace" ? `Mỗi ngày còn lại bán từ ${tien(nghin(t.needed_per_day_vnd))} là bằng ${ky} trước. Giữ nhịp này là đủ.` : `Muốn bằng ${ky} trước, mỗi ngày còn lại phải bán ${tien(nghin(t.needed_per_day_vnd))}, cao hơn nhịp hiện nay.`}</p>}
    {f.profit_status === "missing" && <ChuaDu status="missing" cau={cauLai(f.profit_vnd)} />}
    <p className={phu}>Ước theo trung bình cùng thứ của {so(d.rules.forecast_days)} ngày gần nhất. Trời đổi hay quán nghỉ thì số sẽ khác.</p>
  </div></PhanGap>;
}

const dau = (n: number, chu: string) => n === 0 ? "như cũ" : `${n > 0 ? "+" : "−"}${so(Math.abs(n))}${chu}`;
function ThuDoi({ h, ngayThang }: { h: HeSo; ngayThang: number }) {
  const [doi, datDoi] = useState<Doi>(KHONG_DOI);
  const nay = thuDoi(h, KHONG_DOI, ngayThang), moi = thuDoi(h, doi, ngayThang), coDoi = Object.values(doi).some((x) => x !== 0), lech = nghin(moi.lai) - nghin(nay.lai);
  const o = ([
    { ma: "gia", ten: "Giá mỗi suất", giai: "Cộng vào giá bán của mọi suất", buoc: 1, thap: -3, cao: 5, chu: (n: number) => dau(n, ".000 đ") },
    { ma: "don", ten: "Số đơn", giai: "Nhiều hay ít hơn hiện nay", buoc: 5, thap: -30, cao: 50, chu: (n: number) => dau(n, "%") },
    { ma: "hang", ten: "Giá nguyên liệu", giai: "Lên hay xuống so với kỳ này", buoc: 5, thap: -20, cao: 40, chu: (n: number) => dau(n, "%") },
    h.worker_day_vnd !== null && { ma: "nguoi", ten: "Thêm người làm", giai: `Khoảng ${tien(nghin(h.worker_day_vnd))} một người một ngày`, buoc: 1, thap: 0, cao: 2, chu: (n: number) => n === 0 ? "như cũ" : `+${so(n)} người` },
    h.monthly_bills_vnd !== null && { ma: "thang", ten: "Khoản trả theo tháng", giai: `Đang tính ${tienGon(nghin(h.monthly_bills_vnd))} một tháng`, buoc: 1, thap: batThang(h), cao: 20, chu: (n: number) => dau(n, " tr") },
  ] satisfies (false | { ma: keyof Doi; ten: string; giai: string; buoc: number; thap: number; cao: number; chu: (n: number) => string })[]).filter((x) => x !== false);
  return <PhanGap id="tc-thu" ma="ThuDoiMotThu" ten="Thử đổi một thứ" tom="Bấm thêm bớt, xem lãi một tháng đổi ra sao"><div className={than}>
    <ul aria-label="Những thứ thử đổi được" className="divide-y">{o.map((x) => <li key={x.ma} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2">
      <span className="min-w-0 flex-1 basis-32"><span className="block font-medium">{x.ten}</span><span className={`block ${phu}`}>{x.giai}</span></span>
      <span className="flex items-center gap-1"><Button type="button" variant="outline" size="icon" className="size-11" aria-label={`Bớt: ${x.ten}`} disabled={doi[x.ma] <= x.thap} onClick={() => datDoi({ ...doi, [x.ma]: doi[x.ma] - x.buoc })}><Minus aria-hidden="true" /></Button>
        <span className="min-w-20 text-center font-semibold">{x.chu(doi[x.ma])}</span>
        <Button type="button" variant="outline" size="icon" className="size-11" aria-label={`Thêm: ${x.ten}`} disabled={doi[x.ma] >= x.cao} onClick={() => datDoi({ ...doi, [x.ma]: doi[x.ma] + x.buoc })}><Plus aria-hidden="true" /></Button></span></li>)}</ul>
    <div role="status" className="rounded-lg border p-3"><p className="font-semibold">{coDoi ? `Một tháng ${gon(nghin(moi.lai))}, ${lech === 0 ? "không đổi" : `${lech > 0 ? "thêm" : "bớt"} ${tienGon(Math.abs(lech))}`}` : `Hiện nay một tháng ${gon(nghin(nay.lai))}`}</p>
      <p>{moi.hoaVon === null ? "Bán như vậy không đủ tiền nguyên liệu." : `Hoà vốn ở ${tien(nghin(moi.hoaVon))} một ngày.`}</p></div>
    {coDoi && <Button type="button" variant="outline" className="min-h-11" onClick={() => datDoi(KHONG_DOI)}>Về như hiện nay</Button>}
    <ChuaDu status={h.status} cau={cauLai(moi.lai)} />
    <p className={phu}>Tính cho {so(ngayThang)} ngày bán, theo số của kỳ này; không ghi gì vào sổ. Tăng giá thì khách có thể bớt gọi, bạn tự bớt số đơn để thử.</p>
  </div></PhanGap>;
}
