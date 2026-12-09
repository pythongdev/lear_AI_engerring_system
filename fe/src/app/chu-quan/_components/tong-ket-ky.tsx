"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useId } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

import { loiTongKetKy, useTongKetKy, type SummaryPeriodCode } from "./du-lieu-tong-ket-ky";
import { KhoiDeXuatKy, TomTatKy } from "./khoi-de-xuat-ky";
import { duongSoNgay, KhoiDoanhThuKy } from "./khoi-doanh-thu-ky";
import { KhoiNguoiLamKy } from "./khoi-nguoi-lam-ky";
import { KhoiNguyenLieuKy } from "./khoi-nguyen-lieu-ky";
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

// SaleDate đã là ngày bán của quán: chỉ đổi cách viết, không tính khoảng ngày.
function ngayBan(ngay: string) { return ngay.split("-").reverse().join("/"); }

export function BoChonKy({ period }: { period: SummaryPeriodCode }) {
  const router = useRouter();
  return <div role="group" aria-label="Chọn kỳ tổng kết" className={`flex flex-wrap gap-2 ${leChu}`}>
    {cacKy.map((muc) => <Button key={muc.period} type="button" className="min-h-11"
      variant={period === muc.period ? "default" : "outline"} aria-pressed={period === muc.period}
      onClick={() => router.replace(`/chu-quan?ky=${muc.ky}`)}>{muc.ten}</Button>)}
  </div>;
}

function NoiDungTongKetKy() {
  const thamSo = useSearchParams();
  const period = kyTheoUrl(thamSo.get("ky"));
  const query = useTongKetKy(period);
  const data = query.data;
  const ky = data?.period;

  return <div className="space-y-3">
    <BoChonKy period={period} />
    {query.isPending && <p role="status" className={leChu}>Đang đọc tổng kết kỳ…</p>}
    {data && query.isFetching && <p role="status" className={`text-sm text-muted-foreground ${leChu}`}>Đang cập nhật…</p>}
    {query.isError && <Alert><AlertDescription>
      <p>{ky
        ? `Không đọc được tổng kết kỳ mới. Đang hiện kỳ ${ngayBan(ky.from)} – ${ngayBan(ky.to)}.`
        : "Không đọc được tổng kết kỳ."}</p>
      <p>{loiTongKetKy(query.error)}</p>
      <Button type="button" variant="outline" className="min-h-11" disabled={query.isFetching}
        onClick={() => void query.refetch()}>Đọc lại</Button>
    </AlertDescription></Alert>}
    <div aria-live="polite" aria-atomic="true" className={leChu}>
      {ky && <>
        <h3 className="text-base font-semibold">Kỳ: {ngayBan(ky.from)} – {ngayBan(ky.to)} · {ky.days} ngày</h3>
        <p className="text-sm text-muted-foreground">Kỳ trước: {ngayBan(ky.previous_from)} – {ngayBan(ky.previous_to)}</p>
      </>}
    </div>
    {ky && period === "day" && <p className={`text-sm ${leChu}`}>
      <Link href={duongSoNgay(ky.from)} className="inline-flex min-h-11 items-center underline">Xem sổ ngày này</Link>
    </p>}
    {data?.current.order_count === 0 && <p className={leChu}>Kỳ này chưa có đơn nào.</p>}
    {data && <TomTatKy data={data} />}
    {data && <KhoiDoanhThuKy data={data} />}
    {data && <KhoiNguyenLieuKy data={data} />}
    {data && <KhoiNguoiLamKy data={data} />}
    {data && <KhoiDeXuatKy data={data} />}
  </div>;
}

export function TongKetKy() {
  const id = useId();
  return <section aria-labelledby={id} className="space-y-4 border-t pt-6">
    <h2 id={id} className={`text-xl font-semibold ${leChu}`}>Tổng kết theo kỳ</h2>
    <Suspense fallback={<p role="status">Đang đọc tổng kết kỳ…</p>}><NoiDungTongKetKy /></Suspense>
  </section>;
}
