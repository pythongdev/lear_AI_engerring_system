"use client";
// TKY-15 (ADR-186 điểm 6, 7; shop-facts §8.6 điểm 24, 32): khối *Có nên mở rộng chưa*, theo hàm `dieuKien`, `kMoRong` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Đạt, chưa, chưa đủ số và câu trả lời chung do backend quyết; màn chỉ ghép câu. Kỳ tuần không gọi cửa, chỉ có lối sang tháng, năm.

import Link from "next/link";
import type { ReactNode } from "react";

import type { components } from "@/lib/api/schema";

import { KhoiLon, PhanGap } from "./an-hien";
import { duongKy, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so, dinhDangTien as tien, soThapPhan } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo, ngayDu, NhanKhoi } from "./khoi-ngay";

type K = components["schemas"];
type MoRong = K["OwnerPeriodExpansion"];
type Luat = K["ExpansionRules"];
const TEN = "Có nên mở rộng chưa", phu = "text-sm text-muted-foreground";
const link = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4";
const le = (s: string) => soThapPhan(s.replace(/\.0$/, ""));
const noi = (ds: string[]) => ds.length < 2 ? ds.join("") : `${ds.slice(0, -1).join(", ")} và ${ds[ds.length - 1]}`;
const thuong = (s: string) => s[0].toLowerCase() + s.slice(1);
const hoa = (s: string) => s[0].toUpperCase() + s.slice(1);
const cau = (...ds: (string | false)[]) => `${ds.filter(Boolean).join(". ")}.`;

const KET: Record<NonNullable<MoRong["verdict"]>, string> = {
  ready: "Đủ điều kiện để bắt đầu tính tiền cho quán thứ hai", almost: "Gần đủ. Sửa nốt chỗ chưa đạt rồi hãy tính quán thứ hai",
  not_yet: "Chưa nên mở quán thứ hai. Bán thêm ngay trong quán này trước", incomplete: "Chưa đủ số để trả lời. Ghi đủ những chỗ còn thiếu trước",
};
const NHAN: Record<K["ExpansionStatus"], { kieu: "ok" | "info"; chu: string }> = { met: { kieu: "ok", chu: "Đạt" }, not_met: { kieu: "info", chu: "Chưa" }, unknown: { kieu: "info", chu: "Chưa đủ số" } };

export function KhoiMoRong({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  return period === "week" ? <KyTuan ngay={ngay} /> : <KyDaiHon period={period} ngay={ngay} />;
}

function KyTuan({ ngay }: { ngay: string | undefined }) {
  return <KhoiLon ma="mr" cn="MoRong" ten={TEN} tom="Một tuần chưa đủ để quyết"><div className="p-3">
    <p>Tuần này đông hay vắng có thể chỉ vì thời tiết. Xem theo tháng hoặc năm rồi hãy quyết.</p>
    <p className="flex flex-wrap gap-x-6"><Link href={duongKy("thang", ngay)} scroll={false} className={link}>Xem theo tháng</Link><Link href={duongKy("nam", ngay)} scroll={false} className={link}>Xem theo năm</Link></p>
  </div></KhoiLon>;
}

function KyDaiHon({ period, ngay }: { period: "month" | "year"; ngay: string | undefined }) {
  const q = useCuaKy<MoRong>("expansion", period, ngay, (api, query) => api.GET("/owner-periods/expansion", { params: { query: { ...query, period } } }));
  return <KhoiKy ma="mr" cn="MoRong" ten={TEN} chuKhoi="phần mở rộng" q={q} ngay={ngay} coSo={(d) => d.period.sale_days > 0 || !d.enough_months}
    nhan={(d) => d.met_count !== null && <NhanKhoi kieu={d.verdict === "ready" ? "ok" : "info"}>Đạt {so(d.met_count)}/5</NhanKhoi>}
    tom={(d) => d.verdict ? KET[d.verdict] : `Cần đủ ${so(d.rules.profit_months)} tháng số liệu`}>
    {(d) => !d.conditions || !d.options || !d.verdict ? <ChuaDuThang d={d} /> : <>
      <div className="p-3"><p className="font-semibold">{KET[d.verdict]}.</p><p className={phu}>Đi từ việc rẻ và dễ bỏ nhất. Mỗi lần thử một việc, trong hai tuần.</p></div>
      <NamDieuKien d={d.conditions} luat={d.rules} dat={d.met_count!} />
      <GiaoHang x={d.options.delivery} /><BanThem x={d.options.add_on} /><ThemGio x={d.options.more_hours} />
      <QuanHai x={d.options.second_shop} dat={d.met_count!} /></>}
  </KhoiKy>;
}

const ChuaDuThang = ({ d }: { d: MoRong }) => <p className="p-3">{d.ready_from === null || d.period.first_sale_date === null ? "Máy chưa có số nào."
  : `Cần ${so(d.rules.profit_months)} tháng trọn số liệu tính tới cuối kỳ này. Máy có số từ ${ngayDu(d.period.first_sale_date)}, nên từ ${ngayDu(d.ready_from)} phần này mới trả lời được.`} Cứ ghi đều mỗi ngày.</p>;

/** Khoản tháng đã trừ đủ cả ba tháng. Không ghi khoản nào thì nói thẳng, vì lãi khi ấy cao hơn thật; có khoản mà hụt tháng thì câu *còn thiếu* đã nêu tên. */
const cauTru = (l: K["ExpansionProfit"]) => l.deducted_names.length ? `Lãi đã trừ ${noi(l.deducted_names.map(thuong))}`
  : l.missing_names.length ? "Chưa khoản trả theo tháng nào có số ở cả ba tháng" : "Chưa ghi khoản trả theo tháng nào, kể cả tiền nhà và công của bạn, nên lãi này cao hơn thật";
const KHOAN = { supplies: "nguyên liệu", wages: "tiền công" };

function NamDieuKien({ d, luat, dat }: { d: K["ExpansionConditions"]; luat: Luat; dat: number }) {
  const { full_tables: b, profit: l, smooth: t, short_handed: v, returning: k } = d, thieu = [...l.missing_codes.map((x) => KHOAN[x]), ...l.missing_names.map(thuong)];
  const thang = l.months.map((m) => `tháng ${Number(m.month.slice(5, 7))} ${m.profit_percent === null ? "chưa có số" : `${m.profit_percent < 0 ? "lỗ" : "lãi"} ${so(Math.abs(m.profit_percent))}%${m.profit_status === "final" ? "" : " (chưa đủ khoản)"}`}`);
  const ds: { ten: string; tt: K["ExpansionStatus"]; so: string }[] = [
    { ten: `Kín bàn ít nhất ${so(luat.full_day_percent)}% số ngày`, tt: b.status, so: b.days === 0 ? "Chưa có ngày nào bán xong." : b.table_count === 0 ? "Những ngày ấy máy chưa có bàn nào."
      : cau(`${so(b.full_days)} trên ${so(b.days)} ngày có lúc cả ${so(b.table_count)} bàn cùng có khách`, b.unknown_days > 0 && `${so(b.unknown_days)} ngày không rõ giờ khách ngồi`) },
    { ten: `Lãi từ ${so(luat.profit_percent)}%, ${so(luat.profit_months)} tháng liền`, tt: l.status, so: cau(hoa(noi(thang)), cauTru(l), thieu.length > 0 && `Còn tháng thiếu số: ${noi(thieu)}`) },
    { ten: `Cứ 10 ngày thì ${so(luat.smooth_of_ten)} ngày trơn tru`, tt: t.status, so: t.days === 0 ? "Chưa có ngày nào bán xong." : cau(`${so(t.smooth_days)} trên ${so(t.days)} ngày trơn tru`, t.incomplete_days > 0 && `${so(t.incomplete_days)} ngày chưa đủ số để xét`) },
    { ten: `Vắng một người vẫn ra món dưới ${so(luat.wait_minutes)} phút`, tt: v.status, so: v.short_handed_days === 0 ? "Kỳ này không ngày nào ghi là thiếu người nên chưa thử được."
      : v.peak_wait_minutes === null ? `${so(v.short_handed_days)} ngày thiếu người nhưng không đo được phút chờ.` : `${so(v.short_handed_days)} ngày thiếu người, khách chờ trung bình ${le(v.peak_wait_minutes)} phút giờ đông.` },
    { ten: "Khách cũ quay lại nhiều hơn kỳ trước", tt: k.status, so: k.percent === null || k.previous_percent === null ? "Chưa có kỳ trước để so." : `Kỳ trước ${so(k.previous_percent)}%, kỳ này ${so(k.percent)}% đơn là của khách cũ.` },
  ];
  return <PhanGap id="mr-dk" ma="NamDieuKien" ten="Năm điều kiện mở quán thứ hai" tom={`Đạt ${so(dat)} trên ${so(ds.length)}`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <ul aria-label="Năm điều kiện" className="divide-y">{ds.map((x) => <DongSo key={x.ten} ten={x.ten} phu={x.so} so={<NhanKhoi kieu={NHAN[x.tt].kieu}>{NHAN[x.tt].chu}</NhanKhoi>} />)}</ul>
    <p className={phu}>Năm mốc do bạn chọn. Chỉ tính những ngày đã bán xong; lãi tính trên {so(luat.profit_months)} tháng trọn gần nhất.</p>
  </div></PhanGap>;
}

/** Một hướng: tên, tóm tắt, và các dòng lý do. */
function Huong({ id, ma, ten, tom, dong }: { id: string; ma: string; ten: string; tom: string; dong: [string, ReactNode][] }) {
  return <PhanGap id={id} ma={ma} ten={ten} tom={tom}><dl className="space-y-2 px-3 pb-3 tabular-nums">{dong.map(([x, y]) => <div key={x}><dt className={phu}>{x}</dt><dd className="[overflow-wrap:anywhere]">{y}</dd></div>)}</dl></PhanGap>;
}

function GiaoHang({ x }: { x: K["ExpansionDelivery"] }) {
  const khung = `${x.late_from} tới ${x.late_to}`, lai = x.margin_per_order_vnd, muc = x.hourly_rate_vnd, hoa = x.break_even_orders;
  return <Huong id="mr-giao" ma="GiaoThem" ten={`1. Giao hàng cả lúc ${khung}`} tom={x.late_orders === 0 ? "Chưa đơn nào phải hẹn lại" : `${so(x.late_orders)} đơn đang phải hẹn lại`} dong={[
    ["Vì sao", x.late_orders === 0 || x.late_orders_per_day === null ? "Kỳ này chưa có đơn giao nào đặt trong khung giờ ấy, nên chưa thấy cần." : `Mỗi ngày khoảng ${le(x.late_orders_per_day)} đơn đặt lúc này phải chờ sau ${x.late_to}.`],
    ["Cần thêm", `Một người chỉ lo giao trong ${so(x.hours)} giờ, vì trong quán đang đông nhất.`],
    ["Tiền công người ấy", x.person_cost_vnd === null || muc === null ? <>Chưa có mức mỗi giờ nào nên để trống. <Link href="/chu-quan/nhan-vien" className={link}>Đặt mức mỗi giờ</Link></> : `${tien(x.person_cost_vnd)} một ngày, tính theo mức cao nhất đang trả là ${tien(muc)} một giờ. Chưa gồm xăng xe.`],
    ["Hoà vốn", hoa !== null && x.per_order_vnd !== null && lai !== null ? `Thêm ít nhất ${so(hoa)} đơn mỗi ngày. Mỗi đơn giao ${tien(x.per_order_vnd)}, trừ nguyên liệu còn ${tien(lai)}.`
      : lai !== null && lai <= 0 ? "Mỗi đơn giao hiện không đủ tiền nguyên liệu, nên giao thêm là lỗ thêm." : "Chưa tính được: còn thiếu mức mỗi giờ, đơn giao hoặc tiền nguyên liệu của kỳ."],
    ["Thử thế nào", `Hai tuần, thứ Hai tới thứ Sáu.${hoa === null ? "" : ` Không thêm được ${so(hoa)} đơn mỗi ngày thì dừng.`}`],
    ["Cần bạn quyết", `Nay quán không giao trong ${khung} vì bạn đã chốt vậy. Muốn thử thì bạn đổi giờ nhận giao; máy không tự đổi.`],
  ]} />;
}

function BanThem({ x }: { x: K["ExpansionAddOn"] }) {
  return <Huong id="mr-mon" ma="BanThemMon" ten="2. Bán thêm cho khách đang có" tom={x.per_order_vnd === null ? "Chưa có đơn nào để tính" : `Mỗi đơn đang ${tien(x.per_order_vnd)}`} dong={[
    ["Vì sao", "Không cần thêm bàn, thêm người hay thêm giờ."],
    ["Được bao nhiêu", x.orders_per_day === null || x.extra_dishes_per_day === null ? "Chưa có ngày nào bán xong để tính." : `Mỗi ngày ${le(x.orders_per_day)} đơn. Cứ 10 đơn có một đơn gọi thêm một món thì mỗi ngày bán thêm ${le(x.extra_dishes_per_day)} món. Máy chưa có giá vốn từng món nên chưa nói được lãi thêm bao nhiêu.`],
    ["Thử thế nào", "Người đứng quầy hỏi thêm một câu khi khách gọi món. Đo bằng số món ấy bán mỗi ngày."],
  ]} />;
}

function ThemGio({ x }: { x: K["ExpansionMoreHours"] }) {
  const co = x.peak_start !== null && x.peak_orders !== null && x.last_orders !== null;
  return <Huong id="mr-gio" ma="ThemGio" ten="3. Bán thêm giờ" tom={co ? `Nửa giờ cuối còn ${le(x.last_orders!)} đơn` : "Chưa có đơn nào để tính"} dong={[
    ["Số nói gì", co ? `Nửa giờ từ ${x.peak_start} đông nhất, trung bình ${le(x.peak_orders!)} đơn; nửa giờ từ ${x.last_start} còn ${le(x.last_orders!)} đơn. ${x.late_morning_quiet ? "Kéo dài buổi sáng không đáng." : "Cuối buổi vẫn còn khách, đáng thử bán thêm nửa giờ."}` : "Chưa có ngày nào bán xong để tính."],
    ["Chưa biết", "Buổi chiều hay tối có khách không. Quán chưa bán giờ ấy nên máy không có số."],
    ["Thử thế nào", "Hỏi khách trong hai tuần trước khi thuê thêm ca."],
  ]} />;
}

function QuanHai({ x, dat }: { x: K["ExpansionSecondShop"]; dat: number }) {
  const n = x.profit_per_day_vnd;
  return <Huong id="mr-hai" ma="QuanThuHai" ten="4. Mở quán thứ hai" tom={`Đạt ${so(dat)} trên 5 điều kiện`} dong={[
    ["Vì sao để cuối", "Tốn nhất và khó bỏ nhất. Chỗ vướng ở quán này sẽ theo sang quán kia."],
    ["Máy tính được", n === null ? "Kỳ này còn khoản chưa có số nên chưa nói được quán lãi bao nhiêu một ngày." : `Quán này ${n < 0 ? "lỗ" : "lãi"} ${tien(Math.abs(n))} một ngày bán${x.profit_status === "final" ? "" : ", còn khoản tạm tính"}. Kỳ này đã trừ những khoản nào thì xem ở khối Nhìn chung.`],
    ["Máy không biết", "Tiền thuê, tiền sửa quán, số vốn, và ai trông được quán cũ thay bạn. Bạn cần có đủ bốn thứ này."],
  ]} />;
}
