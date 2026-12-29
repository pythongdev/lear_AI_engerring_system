"use client";
// TKY-12 (ADR-186 điểm 5): khối *Quán chạy có trơn tru không*, theo hàm `kVanHanh` của bản mẫu docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html.
// Đạt, vướng, chưa ghi do backend quyết. Bốn phần của TKY-21 ở phan-chay-ban-ky.tsx.

import Link from "next/link";
import type { ReactNode } from "react";

import type { components } from "@/lib/api/schema";

import { PhanGap } from "./an-hien";
import { duongKy, thuNgay, type MaKyDai } from "./du-lieu-tong-ket-dai";
import { dinhDangSo as so, soThapPhan } from "./khoi-doanh-thu-ky";
import { KhoiKy, useCuaKy } from "./khoi-ky";
import { DongSo, NhanKhoi } from "./khoi-ngay";
import { BanVaLuotKhach, ChamOKhauNao, DienMangDoNghe, GiaoHangKy } from "./phan-chay-ban-ky";

type K = components["schemas"];
type VanHanh = K["OwnerPeriodOperations"];
type DieuKien = K["OwnerPeriodCondition"];
type So = K["OwnerPeriodOperationNumbers"];
const TEN = "Quán chạy có trơn tru không";
const phu = "text-sm text-muted-foreground", link = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4", tieuDe = "pt-1 text-sm font-semibold text-muted-foreground";
const phut = (s: string) => soThapPhan(s.replace(/\.0$/, ""));

/** Tên lúc vướng, và vì sao một ngày chưa có số kèm chỗ nhập. */
const DIEU_KIEN: Record<DieuKien["code"], { vuong: (d: VanHanh) => string; thieu: string; toi?: { duong: string; chu: string } }> = {
  workers: { vuong: () => "Thiếu người", thieu: "Cần số tối thiểu của ngày và số người quầy khai ở màn Quầy", toi: { duong: "/chu-quan/hom-nay#ban", chu: "Đặt số tối thiểu" } },
  waiting: { vuong: (d) => `Quá ${so(d.rules.max_wait_tables)} bàn đợi từ ${so(d.rules.wait_minutes)} phút`, thieu: "Nhiều bàn không có lúc đem món ra", toi: { duong: "/chu-quan/van-hanh", chu: "Bấm đã đem ra ở Vận hành" } },
  cancellations: { vuong: () => "Có đơn huỷ", thieu: "Máy chưa có màn để ghi huỷ đơn" },
  refunds: { vuong: () => "Có hoàn tiền", thieu: "Máy chưa có màn để ghi hoàn tiền" },
  wrong_makes: { vuong: () => "Làm sai món", thieu: "Máy chưa có màn để ghi làm sai món" },
  intake_pauses: { vuong: () => "Dừng nhận đơn", thieu: "Máy chưa có màn để ghi dừng nhận đơn" },
  cash: { vuong: () => "Két chưa đối soát xong", thieu: "Chưa đếm két; máy chưa có màn đếm" },
};
const NEP: Record<VanHanh["habits"][number]["code"], string> = { minimum_set: "Đặt số tối thiểu từ hôm trước", enough_workers: "Đủ người trong giờ bán", supplies_used: "Ghi nguyên liệu đã dùng",
  wages: "Điền tiền công", weather: "Ghi thời tiết", cash: "Đếm két và đối soát" };

export const useVanHanhKy = (period: MaKyDai, ngay: string | undefined) =>
  useCuaKy<VanHanh>("operations", period, ngay, (api, query) => api.GET("/owner-periods/operations", { params: { query } }));

/** Ô *Chờ* của dải số: phút chờ món trong giờ đông. */
export const oCho = (d: VanHanh) => ({ ma: "vh-so", ten: "Chờ", khoi: TEN, so: d.current.peak_wait_minutes === null ? "–" : phut(d.current.peak_wait_minutes), duoi: d.current.peak_wait_minutes === null ? "chưa đo" : "phút" });

/** Điều kiện vướng nhiều ngày nhất trước; bằng nhau thì theo thứ tự của backend. */
const cacVuong = (d: VanHanh) => d.conditions.filter((c) => c.snag_days > 0).sort((a, b) => b.snag_days - a.snag_days);
const cauVuong = (d: VanHanh) => { const v = cacVuong(d)[0]; return v ? `Vướng nhiều nhất: ${DIEU_KIEN[v.code].vuong(d).toLowerCase()}, ${so(v.snag_days)} ngày` : null; };

/** Điều về vận hành cho *Ba điều đáng chú ý*. Còn ngày thiếu số thì nói thiếu trước, không khen. */
export function dieuVanHanh(d: VanHanh): { ten: string; phu: string } | null {
  const n = d.current;
  if (n.days === 0) return null;
  return { ten: n.incomplete_days === n.days ? "Chưa đủ số để nói ngày nào trơn tru" : `${so(n.smooth_days)} trên ${so(n.days)} ngày chạy trơn tru`,
    phu: `${[n.incomplete_days > 0 && n.incomplete_days < n.days && `${so(n.incomplete_days)} ngày chưa đủ số`, cauVuong(d) ?? "Chưa thấy chỗ nào vướng"].filter(Boolean).join(". ")}.` };
}

export function KhoiVanHanhKy({ period, ngay }: { period: MaKyDai; ngay: string | undefined }) {
  const q = useVanHanhKy(period, ngay);
  return <KhoiKy ma="vh" cn="VanHanhKy" ten={TEN} chuKhoi="phần vận hành" q={q} ngay={ngay}
    nhan={({ current: n }) => n.days > 0 && (n.incomplete_days > 0 ? <NhanKhoi kieu="info">Chưa đủ số</NhanKhoi> : <NhanKhoi kieu={n.smooth_days === n.days ? "ok" : "info"}>{so(n.smooth_days)}/{so(n.days)} ngày</NhanKhoi>)}
    tom={(d) => d.current.days === 0 ? "Chưa có ngày nào bán xong để tính" : cauVuong(d) ?? "Chưa thấy chỗ nào vướng"}>
    {(d) => d.current.days === 0 ? <><p className="p-3">Chưa có ngày nào bán xong để tính. Hôm nay được tính từ ngày mai.</p><DienMangDoNghe d={d} /></> : <><Vuong d={d} /><ChamOKhauNao d={d} /><BanVaLuotKhach d={d} /><GiaoHangKy d={d} /><DienMangDoNghe d={d} /><SoVoiKyTruoc d={d} /><Nep d={d} /></>}
  </KhoiKy>;
}

function Vuong({ d }: { d: VanHanh }) {
  const n = d.current, ds = cacVuong(d), thieu = d.conditions.filter((c) => c.unrecorded_days > 0);
  const o = (ten: string, x: number) => <div className="min-w-0 px-1 py-2"><dt className={phu}>{ten}</dt><dd className="text-base font-bold">{so(x)}</dd></div>;
  return <PhanGap id="vh-vuong" ma="VuongODau" ten="Vướng ở đâu" tom={n.incomplete_days > 0 ? `${so(n.incomplete_days)} trên ${so(n.days)} ngày chưa đủ số` : `${so(n.smooth_days)} trên ${so(n.days)} ngày trơn tru`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <dl className="grid grid-cols-3 divide-x rounded-lg border text-center">{o("Trơn tru", n.smooth_days)}{o("Vướng", n.snag_days)}{o("Chưa đủ số", n.incomplete_days)}</dl>
    {ds.length === 0 ? <p>Trong những điều đã ghi, chưa thấy chỗ nào vướng.</p> : <><h4 className={tieuDe}>Chỗ vướng</h4>
      <ul aria-label="Chỗ vướng" className="divide-y">{ds.map((c) => <DongSo key={c.code} ten={DIEU_KIEN[c.code].vuong(d)}
        phu={<>{c.snag_dates.map((x, i) => <span key={x}>{i > 0 && ", "}<Link href={duongKy("ngay", x)} className="inline-flex min-h-11 items-center underline underline-offset-4">{thuNgay(x)}</Link></span>)}{c.snag_days > c.snag_dates.length && ` và ${so(c.snag_days - c.snag_dates.length)} ngày trước đó`}</>}
        so={<b>{so(c.snag_days)} ngày</b>} />)}</ul></>}
    {thieu.length > 0 && <><h4 className={tieuDe}>{so(n.incomplete_days)} ngày chưa đủ số, vì còn thiếu</h4>
      <ul aria-label="Còn thiếu" className="divide-y">{thieu.map((c) => { const x = DIEU_KIEN[c.code];
        return <DongSo key={c.code} ten={x.thieu} phu={x.toi && <Link href={x.toi.duong} className={link}>{x.toi.chu}</Link>} so={<b>{so(c.unrecorded_days)} ngày</b>} />; })}</ul></>}
    <p className={phu}>Ngày trơn tru là đủ {so(d.rules.condition_count)} điều: đủ người, không quá {so(d.rules.max_wait_tables)} bàn đợi từ {so(d.rules.wait_minutes)} phút, không huỷ, không hoàn, không làm sai món, không dừng nhận đơn, két đã đối soát.{" "}
      {n.incomplete_days > 0 && ds.length > 0 && "Ngày vừa có chỗ vướng vừa thiếu số thì đếm ở Chưa đủ số. "}Không tính hôm nay vì ngày chưa xong. Món làm sai chỉ biết khi quầy có ghi: không dòng nào thì máy hiểu là không có.</p>
  </div></PhanGap>;
}

type Dong = { ten: string; phu?: string; x: number | null; y: number | null; chu: (v: number) => ReactNode };
function SoVoiKyTruoc({ d }: { d: VanHanh }) {
  const a = d.current, b = d.previous, cho = (n: So) => n.peak_wait_minutes === null ? null : Number(n.peak_wait_minutes), dem = (dv: string) => (v: number) => `${so(v)} ${dv}`;
  // Số lần của hai kỳ khác số ngày thì không nói hơn kém; phút chờ là trung bình nên vẫn so được.
  const cungNgay = b?.days === a.days;
  const ds: (Dong & { so?: boolean })[] = [
    { ten: "Phút chờ món giờ đông", phu: a.peak_untraced_orders > 0 ? `${so(a.peak_untraced_orders)} đơn không có lúc ra món, không tính` : undefined, x: cho(a), y: b && cho(b), chu: (v) => `${soThapPhan(String(v))} phút`, so: true },
    { ten: `Bàn đợi từ ${so(d.rules.wait_minutes)} phút`, x: a.long_wait_tables, y: b && b.long_wait_tables, chu: dem("bàn") },
    { ten: "Ngày thiếu người", x: a.short_handed_days, y: b && b.short_handed_days, chu: dem("ngày") },
    { ten: "Dừng nhận đơn", x: a.pause_minutes, y: b && b.pause_minutes, chu: dem("phút") },
    { ten: "Đơn huỷ", x: a.cancelled_orders, y: b && b.cancelled_orders, chu: dem("đơn") },
    { ten: "Lần hoàn tiền", x: a.refunds, y: b && b.refunds, chu: dem("lần") },
    { ten: "Làm sai món", x: a.wrong_makes, y: b && b.wrong_makes, chu: dem("lần") },
  ];
  const tom = a.peak_wait_minutes === null ? "Chưa đo được phút chờ món" : b?.peak_wait_minutes == null || b.peak_wait_minutes === a.peak_wait_minutes ? `Chờ món trung bình ${phut(a.peak_wait_minutes)} phút`
    : `Chờ món ${phut(b.peak_wait_minutes)} ${cho(a)! > cho(b)! ? "lên" : "xuống"} ${phut(a.peak_wait_minutes)} phút`;
  return <PhanGap id="vh-so" ma="SoVoiKyTruoc" ten="So với kỳ trước" tom={tom}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <ul aria-label="So với kỳ trước" className="divide-y">{ds.map((o) => <DongSo key={o.ten} ten={o.ten}
      phu={[o.phu, b && `Kỳ trước ${o.y === null ? "chưa ghi" : o.chu(o.y)}`].filter(Boolean).join(". ") || undefined}
      so={o.x === null ? <span className={phu}>Chưa ghi</span> : <><b>{o.chu(o.x)}</b>{o.y !== null && (o.so || cungNgay) && <span className={`block ${phu}`}>{o.x === o.y ? "như cũ" : o.x < o.y ? "tốt hơn" : "kém hơn"}</span>}</>} />)}</ul>
    <p className={phu}>Giờ đông là {d.rules.peak_from} tới {d.rules.peak_to}. Phút chờ tính từ lúc quầy nhận đơn của bàn tới lúc món cuối đem ra.{!b ? " Chưa có kỳ trước để so." : !cungNgay && ` Hai kỳ bán ${so(a.days)} và ${so(b.days)} ngày, nên số lần không so hơn kém.`}</p>
  </div></PhanGap>;
}

function Nep({ d }: { d: VanHanh }) {
  const n = d.current.days, ds = [...d.habits].sort((a, b) => a.kept_days - b.kept_days), it = ds[0];
  return <PhanGap id="vh-nep" ma="SauNep" ten="Sáu nếp giữ quán chạy đều" tom={it.kept_days === n ? "Ngày nào cũng đủ" : `Ít giữ nhất: ${NEP[it.code].toLowerCase()}, ${so(it.kept_days)} trên ${so(n)} ngày`}><div className="space-y-2 px-3 pb-3 tabular-nums">
    <ul aria-label="Sáu nếp" className="divide-y">{ds.map((h) => <DongSo key={h.code} ten={NEP[h.code]}
      phu={<span aria-hidden="true" className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted"><i className="block h-full rounded-full bg-brand" style={{ width: `${Math.round(h.kept_days * 100 / n)}%` }} /></span>} so={<b>{so(h.kept_days)}/{so(n)}</b>} />)}</ul>
    <p className={phu}>Giữ đủ sáu nếp này thì số trong trang mới đúng, và ngày hôm sau đỡ phải xoay xở. <Link href="/chu-quan/hom-nay" className={link}>Mở Quản lý hôm nay</Link></p>
  </div></PhanGap>;
}
