"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useId } from "react";

import { Button } from "@/components/ui/button";
import { KhoiTrangThaiDoc } from "@/components/shared/khoi-trang-thai-doc";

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

// TQG-06: nút ba đoạn liền (bản thiết kế `BoChonKy`); vẫn `role="group"` + `aria-pressed` như BoChonLocCham.
export function BoChonKy({ period }: { period: SummaryPeriodCode }) {
  const router = useRouter();
  return <div role="group" aria-label="Chọn kỳ tổng kết" className={`grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 ${leChu}`}>
    {cacKy.map((muc) => {
      const chon = muc.period === period;
      return <Button key={muc.ky} type="button" variant="ghost" aria-pressed={chon}
        className={`min-h-11 font-semibold ${chon ? "bg-card text-foreground shadow-sm hover:bg-card dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary" : "text-muted-foreground"}`}
        onClick={() => router.replace(`/chu-quan?ky=${muc.ky}`)}>{muc.ten}</Button>;
    })}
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
