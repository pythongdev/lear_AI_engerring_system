"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useId, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";

import { loiTongKetKy, useTongKetKy, type SummaryPeriodCode } from "./du-lieu-tong-ket-ky";
import { KhoiDeXuatKy, TomTatKy } from "./khoi-de-xuat-ky";
import { duongSoNgay, KhoiDoanhThuKy } from "./khoi-doanh-thu-ky";
import { KhoiHieuQuaKy, KhoiNguoiLamTrongKy } from "./khoi-nguoi-lam-ky";
import { KhoiNguyenLieuDaDungKy } from "./khoi-nguyen-lieu-ky";
import { leChu } from "./khung-trang";

const cacKy = [
  { ky: "ngay", period: "day", ten: "Hôm nay" },
  { ky: "tuan", period: "week", ten: "Tuần này" },
  { ky: "thang", period: "month", ten: "Tháng này" },
] as const;

// Kỳ đang xem đọc từ `?ky=` — thiếu hay lạ ⇒ day. Dùng chung với vùng Cần chú ý để hai nơi cùng một khoá đọc.
export function kyTheoUrl(ky: string | null): SummaryPeriodCode {
  return cacKy.find((muc) => muc.ky === ky)?.period ?? "day";
}
export function tenKy(period: SummaryPeriodCode) { return cacKy.find((muc) => muc.period === period)?.ten ?? ""; }

// SaleDate đã là ngày bán của quán: chỉ đổi cách viết, không tính khoảng ngày. Thứ trong tuần đọc theo UTC của chính
// chuỗi ngày (không theo đồng hồ máy), nên không lệch ngày dù máy ở múi giờ nào (TQG-06).
function ngayBan(ngay: string) { return ngay.split("-").reverse().join("/"); }
const thuTrongTuan = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "UTC" });
function thu(ngay: string) { return thuTrongTuan.format(new Date(`${ngay}T00:00:00Z`)); }
function khoang(tu: string, den: string) { return tu === den ? ngayBan(tu) : `${ngayBan(tu)} – ${ngayBan(den)}`; }

// TQG-06: một dòng kỳ — kỳ một ngày ghi thứ + ngày, kỳ dài ghi khoảng + số ngày backend trả; nối kỳ trước.
export function dongKy(ky: { from: string; to: string; days: number; previous_from: string; previous_to: string }) {
  const nay = ky.from === ky.to ? `${thu(ky.from)} ${ngayBan(ky.from)}` : `${khoang(ky.from, ky.to)} (${ky.days} ngày)`;
  return `${nay} · so với ${khoang(ky.previous_from, ky.previous_to)}`;
}

/** Nơi bày phần kỳ: đường của trang, và có kỳ *Hôm nay* hay không. Trang có khối riêng cho ngày thì chỉ tuần và tháng (T-551). */
export type NoiBay = { duong: string; ten: string; coNgay: boolean };
const TREN_TONG_QUAN: NoiBay = { duong: "/chu-quan", ten: "Tổng kết theo kỳ", coNgay: true };

// TQG-06: nút ba đoạn liền (bản thiết kế `BoChonKy`); vẫn `role="group"` + `aria-pressed` như BoChonLocCham.
export function BoChonKy({ period, tren = TREN_TONG_QUAN }: { period: SummaryPeriodCode; tren?: NoiBay }) {
  const router = useRouter();
  return <div role="group" aria-label="Chọn kỳ tổng kết" className={`grid w-full gap-1 rounded-xl bg-muted p-1 sm:w-90 ${tren.coNgay ? "grid-cols-3" : "grid-cols-2"}`}>
    {cacKy.filter((muc) => tren.coNgay || muc.period !== "day").map((muc) => {
      const chon = muc.period === period;
      return <Button key={muc.ky} type="button" variant="ghost" aria-pressed={chon}
        className={`min-h-11 font-semibold ${chon ? "bg-card text-foreground shadow-sm hover:bg-card dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary" : "text-muted-foreground"}`}
        onClick={() => router.replace(`${tren.duong}?ky=${muc.ky}`, ...(tren.coNgay ? [] : [{ scroll: false }]))}>{muc.ten}</Button>;
    })}
  </div>;
}

// T-510 (bản thử 2, chỗ đổi 5): tiêu đề và bộ chọn kỳ cùng một hàng từ 640 px.
function DauKy({ id, ten, children }: { id: string; ten: string; children?: ReactNode }) {
  return <div className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${leChu}`}>
    <h2 id={id} className="text-xl font-semibold">{ten}</h2>
    {children}
  </div>;
}

function NoiDungTongKetKy({ id, tren }: { id: string; tren: NoiBay }) {
  const thamSo = useSearchParams();
  const theoUrl = kyTheoUrl(thamSo.get("ky"));
  const period = theoUrl === "day" && !tren.coNgay ? "week" : theoUrl;
  const query = useTongKetKy(period);
  const data = query.data;
  const ky = data?.period;

  return <div className="space-y-3">
    <DauKy id={id} ten={tren.ten}><BoChonKy period={period} tren={tren} /></DauKy>
    <KhoiTrangThaiDoc dangTaiLanDau={query.isPending} chuTai="Đang đọc tổng kết kỳ…"
      dangCapNhat={!!data && query.isFetching} chuCapNhat="Đang cập nhật…"
      className={leChu} classNameCapNhat="text-sm text-muted-foreground"
      loi={query.isError ? <>
        <p>{ky
          ? `Không đọc được tổng kết kỳ mới. Đang hiện kỳ ${ngayBan(ky.from)} – ${ngayBan(ky.to)}.`
          : "Không đọc được tổng kết kỳ."}</p>
        <p>{loiTongKetKy(query.error)}</p>
      </> : undefined}
      docLai={() => void query.refetch()} chuDocLai="Đọc lại" dangDocLai={query.isFetching} />
    <div aria-live="polite" aria-atomic="true" className={leChu}>
      {ky && <p className="text-sm text-muted-foreground">{dongKy(ky)}</p>}
    </div>
    {ky && period === "day" && <p className={`text-sm ${leChu}`}>
      <Link href={duongSoNgay(ky.from)} className="inline-flex min-h-11 items-center underline">Xem sổ ngày này</Link>
    </p>}
    {data?.current.order_count === 0 && <p className={leChu}>Kỳ này chưa có đơn nào.</p>}
    {data && <TomTatKy data={data} />}
    {/* T-510 (chỗ đổi 6): từ 1024 px hai cột — doanh thu, người làm | nguyên liệu, hiệu quả, đề xuất. */}
    {data && <div className="grid gap-3 lg:grid-cols-[3fr_2fr] lg:items-start">
      <div className="grid min-w-0 gap-3">
        <KhoiDoanhThuKy data={data} />
        <KhoiNguoiLamTrongKy data={data} />
      </div>
      <div className="grid min-w-0 gap-3">
        <KhoiNguyenLieuDaDungKy data={data} />
        <KhoiHieuQuaKy data={data} />
        <KhoiDeXuatKy data={data} />
      </div>
    </div>}
  </div>;
}

export function TongKetKy({ tren = TREN_TONG_QUAN }: { tren?: NoiBay } = {}) {
  const id = useId();
  return <section aria-labelledby={id} className="border-t pt-6">
    <Suspense fallback={<><DauKy id={id} ten={tren.ten} /><p role="status">Đang đọc tổng kết kỳ…</p></>}><NoiDungTongKetKy id={id} tren={tren} /></Suspense>
  </section>;
}
